const axios = require('axios');
const JobListing = require('../models/JobListing');
const { normalizeRemotiveJob, normalizeArbeitnowJob, normalizeJobvettaJob } = require('../utils/jobNormalizer');

/**
 * Service to aggregate jobs from multiple free public APIs
 * Pluggable architecture supports adding new providers easily.
 */

const providers = [
  {
    name: 'Remotive',
    fetch: async (query = '', category = '', limit = 20) => {
      const jobs = [];
      const remotiveUrl = `https://remotive.com/api/remote-jobs?search=${encodeURIComponent(query)}&limit=${limit}`;
      const res = await axios.get(remotiveUrl);
      
      if (res.data && res.data.jobs) {
        let remotiveJobs = res.data.jobs;
        
        // Remotive often ignores the search query, so strictly filter locally
        if (query) {
          const q = query.toLowerCase().split(' ');
          remotiveJobs = remotiveJobs.filter(j => {
            const searchStr = `${j.title} ${j.company_name} ${j.tags ? j.tags.join(' ') : ''}`.toLowerCase();
            return q.some(word => word.length > 2 && searchStr.includes(word));
          });
        }

        remotiveJobs.forEach(job => {
          jobs.push(normalizeRemotiveJob(job));
        });
      }
      return jobs;
    }
  },
  {
    name: 'Arbeitnow',
    fetch: async (query = '', category = '', limit = 20) => {
      const jobs = [];
      const res = await axios.get('https://www.arbeitnow.com/api/job-board-api');
      
      if (res.data && res.data.data) {
        let arbeitJobs = res.data.data;
        
        // Arbeitnow doesn't have a robust search query parameter in the free tier
        if (query) {
          const q = query.toLowerCase().split(' ');
          arbeitJobs = arbeitJobs.filter(j => {
            const searchStr = `${j.title} ${j.company_name} ${j.tags ? j.tags.join(' ') : ''}`.toLowerCase();
            return q.some(word => word.length > 2 && searchStr.includes(word));
          });
        }
        
        arbeitJobs = arbeitJobs.slice(0, limit);

        arbeitJobs.forEach(job => {
          jobs.push(normalizeArbeitnowJob(job));
        });
      }
      return jobs;
    }
  },
  {
    name: 'Jobvetta',
    fetch: async () => {
      const jobs = [];
      const apiKey = process.env.JOBVETTA_API_KEY;
      
      if (!apiKey) {
        console.warn('Jobvetta API Key not found. Skipping Jobvetta sync.');
        return jobs; // Return empty silently if no key configured yet
      }

      // 5 diverse tech searches mapped from requirements
      const queries = [
        'React',
        'Backend',
        'Full Stack',
        'Data',
        'DevOps'
      ];

      for (const q of queries) {
        try {
          const res = await axios.get(`https://api.jobvetta.com/v1/jobs`, {
            params: { query: q, limit: 10 },
            headers: { 'Authorization': `Bearer ${apiKey}` },
            timeout: 8000 // Prevents sync script from hanging
          });

          if (res.data && Array.isArray(res.data.jobs)) {
            res.data.jobs.forEach(job => {
              jobs.push(normalizeJobvettaJob(job));
            });
          }
        } catch (err) {
          console.error(`Jobvetta query '${q}' failed:`, err.message);
          // Continue to next query rather than failing the entire provider
        }
      }
      
      return jobs;
    }
  }
  // Add new providers here seamlessly
];

exports.syncExternalJobs = async () => {
  const stats = {};
  const syncTime = new Date();
  const limit = 500; // Large limit for background fetching

  // Execute all registered providers in parallel
  const results = await Promise.allSettled(
    providers.map(provider => provider.fetch('', '', limit).then(jobs => ({ name: provider.name, jobs })))
  );

  for (let index = 0; index < results.length; index++) {
    const result = results[index];
    const providerName = providers[index].name;

    if (result.status === 'fulfilled') {
      const { jobs } = result.value;
      const bulkOps = jobs.map(jobData => {
        jobData.lastSeenAt = syncTime;
        jobData.status = 'ACTIVE';
        return {
          updateOne: {
            filter: { externalId: jobData.externalId },
            update: { $set: jobData },
            upsert: true
          }
        };
      });

      if (bulkOps.length > 0) {
        try {
          await JobListing.bulkWrite(bulkOps, { ordered: false });
        } catch (dbErr) {
          console.error(`Error saving ${providerName} jobs to DB:`, dbErr.message);
        }
      }

      stats[providerName] = {
        status: 'SUCCESS',
        fetched: jobs.length,
        normalized: jobs.length,
        upserted: bulkOps.length,
        syncTime
      };
    } else {
      console.error(`Error fetching from ${providerName} API:`, result.reason.message);
      stats[providerName] = {
        status: 'FAILURE',
        error: result.reason.message
      };
    }
  }

  // SAFE EXPIRATION LOGIC
  // A provider's jobs may ONLY be considered for expiration after that provider's sync succeeds.
  // Never expire curated jobs (isInternal: true).
  const expirationHours = parseInt(process.env.JOB_EXPIRATION_HOURS) || 72;
  const expirationThreshold = new Date(Date.now() - expirationHours * 60 * 60 * 1000);

  for (const providerName of Object.keys(stats)) {
    const providerStat = stats[providerName];
    if (providerStat.status === 'SUCCESS') {
      try {
        const expireRes = await JobListing.updateMany(
          { 
            isInternal: false,
            sourceApi: providerName,
            status: 'ACTIVE',
            lastSeenAt: { $lt: expirationThreshold }
          },
          { $set: { status: 'EXPIRED' } }
        );
        providerStat.expired = expireRes.modifiedCount || 0;
      } catch (err) {
        console.error(`Error expiring stale jobs for ${providerName}:`, err.message);
        providerStat.expired = 0;
      }
    } else {
      // Keep existing jobs untouched if provider fails
      providerStat.expired = 0;
    }
  }

  return stats;
};

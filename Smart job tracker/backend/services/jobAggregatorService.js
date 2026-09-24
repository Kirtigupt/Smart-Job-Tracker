const axios = require('axios');
const JobListing = require('../models/JobListing');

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
          jobs.push({
            externalId: `remotive_${job.id}`,
            title: job.title,
            companyName: job.company_name,
            companyLogo: job.company_logo || '',
            location: job.candidate_required_location || 'Remote',
            workMode: 'Remote',
            salaryRange: job.salary || '',
            description: job.description,
            requirements: job.tags || [],
            sourceUrl: job.url,
            postedDate: new Date(job.publication_date),
            sourceApi: 'Remotive',
            tags: job.tags || [],
            isInternal: false
          });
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
          jobs.push({
            externalId: `arbeitnow_${job.slug}`,
            title: job.title,
            companyName: job.company_name,
            companyLogo: '',
            location: job.location || 'Remote',
            workMode: job.remote ? 'Remote' : 'Onsite',
            salaryRange: '',
            description: job.description,
            requirements: job.tags || [],
            sourceUrl: job.url,
            postedDate: new Date(job.created_at * 1000),
            sourceApi: 'Arbeitnow',
            tags: job.tags || [],
            isInternal: false
          });
        });
      }
      return jobs;
    }
  }
  // Add new providers here seamlessly
];

exports.syncExternalJobs = async (query = '', category = '', limit = 20) => {
  let aggregatedJobs = [];

  // Execute all registered providers in parallel
  const results = await Promise.allSettled(
    providers.map(provider => provider.fetch(query, category, limit))
  );

  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      aggregatedJobs = aggregatedJobs.concat(result.value);
    } else {
      console.error(`Error fetching from ${providers[index].name} API:`, result.reason.message);
    }
  });

  // Clean up stale cache (jobs older than 6 hours)
  try {
    const sixHoursAgo = new Date(Date.now() - 6 * 60 * 60 * 1000);
    // Never delete our curated fallback data (isInternal: true)
    await JobListing.deleteMany({ isInternal: false, updatedAt: { $lt: sixHoursAgo } });
  } catch (err) {
    console.error('Error cleaning up stale jobs:', err.message);
  }

  // Cache fetched jobs in DB using bulk operations to optimize performance
  if (aggregatedJobs.length > 0) {
    try {
      const bulkOps = aggregatedJobs.map(jobData => ({
        updateOne: {
          filter: { externalId: jobData.externalId },
          update: { $set: jobData },
          upsert: true
        }
      }));
      await JobListing.bulkWrite(bulkOps, { ordered: false });
    } catch (dbErr) {
      console.error('Error saving jobs to DB:', dbErr.message);
    }
  }

  return aggregatedJobs;
};

const JobListing = require('../models/JobListing');
const SavedJob = require('../models/SavedJob');
const SearchHistory = require('../models/SearchHistory');
const jobAggregatorService = require('../services/jobAggregatorService');

// Helper to expand common job titles to broader keywords based on semantic clusters
const expandSearchQuery = (query) => {
  const synonyms = [
    { keys: ['full stack', 'mern', 'mean'], terms: 'full stack backend frontend developer engineer' },
    { keys: ['frontend', 'front end', 'front-end', 'react', 'vue', 'angular', 'css', 'html', 'ui'], terms: 'frontend ui web developer engineer' },
    { keys: ['backend', 'back end', 'back-end', 'node', 'java', 'python', 'django', 'express', 'spring', 'api', 'c#', '.net', 'golang', 'php'], terms: 'backend server api database developer engineer' },
    { keys: ['data', 'machine learning', 'ai', 'artificial intelligence', 'sql', 'pandas', 'analytics'], terms: 'data analyst scientist analytics machine learning' },
    { keys: ['software', 'engineer', 'developer', 'programmer'], terms: 'software engineer developer programming coding' },
    { keys: ['devops', 'aws', 'cloud', 'ci/cd', 'docker', 'kubernetes', 'infrastructure'], terms: 'devops aws cloud infrastructure ci cd docker kubernetes' },
    { keys: ['product', 'manager', 'owner', 'agile', 'scrum'], terms: 'product manager owner agile scrum management' }
  ];
  
  let expanded = query.toLowerCase();
  
  // Find which clusters this query belongs to
  const matchingTerms = [];
  synonyms.forEach(cluster => {
    const isMatch = cluster.keys.some(key => expanded.includes(key));
    if (isMatch) {
      matchingTerms.push(cluster.terms);
    }
  });

  if (matchingTerms.length > 0) {
    // Append the clustered terms, increasing their frequency for higher textScore relevance
    expanded = `${expanded} ${matchingTerms.join(' ')}`;
  }
  
  return expanded;
};

// Calculate slice parameters for mixed distribution (target 70% India, 30% International)
const calculatePaginationSlices = (indiaTotal, intlTotal, limit, pageNum) => {
  const targetIndia = Math.round(limit * 0.7);
  const targetIntl = limit - targetIndia;

  let consumedIndia = 0;
  let consumedIntl = 0;

  for (let p = 1; p < pageNum; p++) {
    const remainInd = Math.max(0, indiaTotal - consumedIndia);
    const remainIntl = Math.max(0, intlTotal - consumedIntl);

    let takeInd = Math.min(targetIndia, remainInd);
    let takeIntl = Math.min(targetIntl, remainIntl);

    if (takeInd < targetIndia) {
      const extraIntl = Math.min(remainIntl - takeIntl, targetIndia - takeInd);
      takeIntl += Math.max(0, extraIntl);
    } else if (takeIntl < targetIntl) {
      const extraInd = Math.min(remainInd - takeInd, targetIntl - takeIntl);
      takeInd += Math.max(0, extraInd);
    }

    consumedIndia += takeInd;
    consumedIntl += takeIntl;
  }

  const remainInd = Math.max(0, indiaTotal - consumedIndia);
  const remainIntl = Math.max(0, intlTotal - consumedIntl);

  let fetchIndiaCount = Math.min(targetIndia, remainInd);
  let fetchIntlCount = Math.min(targetIntl, remainIntl);

  if (fetchIndiaCount < targetIndia) {
    const extraIntl = Math.min(remainIntl - fetchIntlCount, targetIndia - fetchIndiaCount);
    fetchIntlCount += Math.max(0, extraIntl);
  } else if (fetchIntlCount < targetIntl) {
    const extraInd = Math.min(remainInd - fetchIndiaCount, targetIntl - fetchIntlCount);
    fetchIndiaCount += Math.max(0, extraInd);
  }

  return {
    skipIndia: consumedIndia,
    limitIndia: fetchIndiaCount,
    skipIntl: consumedIntl,
    limitIntl: fetchIntlCount
  };
};

// Interleave jobs with 2:1 priority for India listings
const interleaveJobs = (indiaJobs, intlJobs) => {
  const result = [];
  let i = 0, j = 0;
  while (i < indiaJobs.length || j < intlJobs.length) {
    for (let k = 0; k < 2 && i < indiaJobs.length; k++) {
      result.push(indiaJobs[i++]);
    }
    if (j < intlJobs.length) {
      result.push(intlJobs[j++]);
    }
    if (i >= indiaJobs.length && j < intlJobs.length) {
      while (j < intlJobs.length) {
        result.push(intlJobs[j++]);
      }
    }
  }
  return result;
};

// @desc    Search jobs from external API and cache to DB, and merge with internal jobs
// @route   GET /api/job-search
// @access  Private
exports.searchJobs = async (req, res) => {
  try {
    const { 
      query = '', 
      category = '', 
      limit = 20, 
      page = 1,
      workMode = '',
      experienceLevel = '',
      jobType = '',
      isInternal = '',
      location = '',
      skills = '',
      tab = 'all'
    } = req.query;

    if (query && req.user) {
      await SearchHistory.create({
        user: req.user.id,
        searchQuery: query,
        filters: req.query
      });
    }

    let pageNum = parseInt(page);
    let limitNum = parseInt(limit);
    if (isNaN(pageNum) || pageNum < 1) pageNum = 1;
    if (isNaN(limitNum) || limitNum < 1 || limitNum > 50) limitNum = 20;

    let cachedJobs = [];
    let dbQuery = { status: { $in: ['Active', 'ACTIVE'] } };
    
    // 3. Easy Apply rule: only filter if user explicitly selected it
    if (isInternal === 'true') {
      dbQuery.isInternal = true;
    }

    let sortObj = { postedDate: -1 };
    
    // 1. Unified Search
    if (query) {
      const expandedQuery = expandSearchQuery(query);
      dbQuery.$text = { $search: expandedQuery };
      sortObj = { score: { $meta: 'textScore' }, postedDate: -1 };
    }

    // Initialize $and array to correctly combine complex OR-based filters
    dbQuery.$and = [];

    // Filter by Tab (Saved / Applied)
    let isUserTab = false;
    let tabCounts = { all: 0, applied: 0, saved: 0 };

    if (req.user) {
      try {
        const [allCount, savedCount, appliedCount] = await Promise.all([
          JobListing.countDocuments({ status: { $in: ['Active', 'ACTIVE'] } }),
          SavedJob.countDocuments({ user: req.user.id }),
          require('../models/Job').countDocuments({ user: req.user.id, jobListingId: { $exists: true, $ne: null } })
        ]);
        tabCounts.all = allCount;
        tabCounts.saved = savedCount;
        tabCounts.applied = appliedCount;
      } catch (err) {
        console.error('Error fetching tab counts:', err);
      }

      if (tab === 'saved') {
        isUserTab = true;
        const userSaved = await SavedJob.find({ user: req.user.id }).select('jobListing');
        const savedIds = userSaved.map(s => s.jobListing).filter(Boolean);
        dbQuery._id = { $in: savedIds };
      } else if (tab === 'applied') {
        isUserTab = true;
        const userTracked = await require('../models/Job').find({ 
          user: req.user.id, 
          jobListingId: { $exists: true, $ne: null } 
        }).select('jobListingId');
        const trackedIds = userTracked.map(t => t.jobListingId).filter(Boolean);
        dbQuery._id = { $in: trackedIds };
      }
    }

    // 2. Advanced Filters
    if (workMode && workMode !== 'Any' && workMode !== 'all') {
      dbQuery.workMode = { $regex: new RegExp(workMode, 'i') };
    }
    
    if (experienceLevel && experienceLevel !== 'Any' && experienceLevel !== 'all') {
      const expRegex = new RegExp(experienceLevel, 'i');
      dbQuery.$and.push({
        $or: [
          { experienceLevel: { $regex: expRegex } },
          { title: { $regex: expRegex } },
          { tags: { $regex: expRegex } }
        ]
      });
    }
    
    if (jobType && jobType !== 'Any' && jobType !== 'all') {
      const typeRegex = new RegExp(jobType.replace('-', '.*'), 'i');
      dbQuery.$and.push({
        $or: [
          { jobType: { $regex: typeRegex } },
          { description: { $regex: typeRegex } },
          { tags: { $regex: typeRegex } }
        ]
      });
    }

    if (category && category !== 'All' && category !== 'all') {
      const catRegex = new RegExp(category.replace(/-/g, '.*'), 'i');
      dbQuery.$and.push({
        $or: [
          { tags: { $regex: catRegex } },
          { jobCategory: { $regex: catRegex } },
          { title: { $regex: catRegex } }
        ]
      });
    }

    // Location filtering
    const INDIA_LOCATION_REGEX = /\b(India|Bangalore|Bengaluru|Delhi|New Delhi|NCR|Mumbai|Bombay|Pune|Hyderabad|Chennai|Madras|Kolkata|Calcutta|Noida|Gurgaon|Gurugram|Ahmedabad|Jaipur|Kochi|Cochin|Chandigarh|Indore|Coimbatore|Trivandrum|Thiruvananthapuram|Karnataka|Maharashtra|Tamil Nadu|Telangana|Uttar Pradesh|Haryana|Kerala|Gujarat|West Bengal|Rajasthan|Punjab|Madhya Pradesh|Andhra Pradesh)\b/i;
    const WORLDWIDE_REMOTE_REGEX = /^(Worldwide|Anywhere|Global|Remote - Worldwide|Remote \(Worldwide\)|Anywhere in the World|APAC)$/i;

    const indiaConditionOr = [
      { location: { $regex: INDIA_LOCATION_REGEX } },
      { sourceApi: 'IndianAPI' },
      { currency: 'INR' },
      {
        $and: [
          { workMode: { $regex: /remote/i } },
          { location: { $regex: WORLDWIDE_REMOTE_REGEX } }
        ]
      }
    ];

    const trimmedLocation = (location || '').trim();
    const isSpecificLocation = isUserTab || Boolean(
      trimmedLocation && 
      trimmedLocation.toLowerCase() !== 'all' && 
      trimmedLocation.toLowerCase() !== 'global'
    );

    if (isSpecificLocation && !isUserTab) {
      if (trimmedLocation.toLowerCase() === 'india') {
        dbQuery.$and.push({ $or: indiaConditionOr });
      } else {
        const escapeRegex = (text) => text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
        dbQuery.$and.push({
          location: { $regex: new RegExp(escapeRegex(trimmedLocation), 'i') }
        });
      }
    }

    if (skills) {
      const skillsArray = skills.split(',').map(s => s.trim()).filter(s => s.length > 0);
      if (skillsArray.length > 0) {
        const escapeRegex = (text) => text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
        const skillsRegex = skillsArray.map(s => new RegExp(escapeRegex(s), 'i'));
        // Require all selected skills
        skillsRegex.forEach(regex => {
          dbQuery.$and.push({ tags: { $regex: regex } });
        });
      }
    }

    // Cleanup empty $and array so MongoDB doesn't throw an error
    if (dbQuery.$and.length === 0) {
      delete dbQuery.$and;
    }

    let jobs = [];
    let total = 0;
    let isFallback = false; // Preserved for API response shape

    const projection = dbQuery.$text ? { score: { $meta: 'textScore' } } : {};

    try {
      if (isSpecificLocation) {
        // Explicit location query: standard single-path pagination
        const skip = (pageNum - 1) * limitNum;
        const results = await JobListing.find(dbQuery, projection)
          .sort(sortObj)
          .skip(skip)
          .limit(limitNum);
        const count = await JobListing.countDocuments(dbQuery);
        jobs = results;
        total = count;
      } else {
        // Default Mixed Feed: 70% India prioritization + 30% International
        const baseConditions = dbQuery.$and ? [...dbQuery.$and] : [];
        const baseQuery = { ...dbQuery };
        delete baseQuery.$and;

        const indiaQuery = {
          ...baseQuery,
          $and: [...baseConditions, { $or: indiaConditionOr }]
        };

        const intlQuery = {
          ...baseQuery,
          $and: [...baseConditions, { $nor: indiaConditionOr }]
        };

        const indiaTotal = await JobListing.countDocuments(indiaQuery);
        const intlTotal = await JobListing.countDocuments(intlQuery);
        total = indiaTotal + intlTotal;

        const { skipIndia, limitIndia, skipIntl, limitIntl } = calculatePaginationSlices(
          indiaTotal,
          intlTotal,
          limitNum,
          pageNum
        );

        let pageIndia = [];
        if (limitIndia > 0) {
          pageIndia = await JobListing.find(indiaQuery, projection)
            .sort(sortObj)
            .skip(skipIndia)
            .limit(limitIndia);
        }

        let pageIntl = [];
        if (limitIntl > 0) {
          pageIntl = await JobListing.find(intlQuery, projection)
            .sort(sortObj)
            .skip(skipIntl)
            .limit(limitIntl);
        }

        jobs = interleaveJobs(pageIndia, pageIntl);
      }

      // 4. Augment jobs with isSaved and trackedStatus for the UI
      if (req.user && jobs.length > 0) {
        const jobIds = jobs.map(j => j._id);
        const savedJobs = await SavedJob.find({ user: req.user.id, jobListing: { $in: jobIds } });
        const trackedJobs = await require('../models/Job').find({ user: req.user.id, jobListingId: { $in: jobIds } });

        const savedSet = new Set(savedJobs.map(sj => sj.jobListing.toString()));
        const trackedMap = new Map();
        trackedJobs.forEach(tj => trackedMap.set(tj.jobListingId.toString(), tj.status));

        jobs = jobs.map(job => {
          const jobObj = job.toObject ? job.toObject() : job;
          jobObj.isSaved = savedSet.has(job._id.toString());
          jobObj.trackedStatus = trackedMap.get(job._id.toString()) || null;
          return jobObj;
        });
      }
      
    } catch (dbQueryErr) {
      console.error('Error querying DB:', dbQueryErr);
      jobs = [];
      total = 0;
    }

    const totalPages = Math.ceil(total / limitNum) || 1;
    res.status(200).json({
      success: true,
      isFallback,
      jobs: jobs,
      counts: {
        all: tabCounts.all || total,
        applied: tabCounts.applied,
        saved: tabCounts.saved
      },
      pagination: {
        page: pageNum,
        limit: limitNum,
        totalJobs: total,
        totalPages: totalPages,
        hasNextPage: pageNum < totalPages,
        hasPreviousPage: pageNum > 1
      }
    });

  } catch (error) {
    console.error('Server error during job search:', error);
    res.status(500).json({ message: 'Server error during job search.' });
  }
};

// @desc    Get autocomplete suggestions for search
// @route   GET /api/job-search/autocomplete
// @access  Private
exports.getAutocompleteSuggestions = async (req, res) => {
  try {
    const { q } = req.query;
    console.log(`[Autocomplete] Requested query: "${q}"`);
    if (!q || q.length < 2) {
      return res.status(200).json({ success: true, data: [] });
    }

    // Escape regex characters and handle hyphen/space interchangeability
    const escapeRegex = (text) => text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
    let searchTerms = [q, q.replace(/\s+/g, '-'), q.replace(/-/g, ' ')];
    const regexPattern = searchTerms.map(escapeRegex).join('|');
    const regex = new RegExp(regexPattern, 'i');
    
    // Find up to 50 unique titles, companies, or tags
    const jobs = await JobListing.find({
      $or: [
        { title: { $regex: regex } },
        { companyName: { $regex: regex } },
        { tags: { $regex: regex } }
      ]
    })
    .select('title companyName tags')
    .limit(50)
    .lean();

    const suggestionsMap = new Map();
    
    // 1. Extract exact titles & companies from real data
    jobs.forEach(job => {
      if (job.title && regex.test(job.title)) {
        suggestionsMap.set(job.title.toLowerCase(), { id: job._id.toString(), title: job.title, companyName: job.companyName });
      }
      if (job.companyName && regex.test(job.companyName)) {
        suggestionsMap.set(job.companyName.toLowerCase(), { id: `comp-${job._id}`, title: job.companyName, companyName: 'Company' });
      }
      if (job.tags && job.tags.length > 0) {
        job.tags.forEach(tag => {
          if (regex.test(tag)) {
            const formattedTag = tag.charAt(0).toUpperCase() + tag.slice(1);
            suggestionsMap.set(tag.toLowerCase(), { id: `tag-${job._id}-${tag}`, title: formattedTag, companyName: 'Skill / Tech' });
          }
        });
      }
    });

    // 2. Dynamic Fallback generation for ANY query (Requirement: no hardcoded fullstack)
    // If we have few DB results, we construct logical job titles out of the user's query
    if (suggestionsMap.size < 5) {
      const qTitle = q.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
      
      const dynamicFallbacks = [
        `${qTitle} Engineer`,
        `${qTitle} Developer`,
        `Senior ${qTitle}`,
        `${qTitle} Manager`,
        `${qTitle} Analyst`,
        `${qTitle} Specialist`,
        `${qTitle} Designer`,
        `Lead ${qTitle}`
      ];

      dynamicFallbacks.forEach((f, idx) => {
        if (!suggestionsMap.has(f.toLowerCase())) {
          suggestionsMap.set(f.toLowerCase(), { id: `mock-${idx}`, title: f, companyName: 'AI Recommended' });
        }
      });
    }

    // Convert Map to array and limit to top 8 suggestions
    const result = Array.from(suggestionsMap.values()).slice(0, 8);
    console.log(`[Autocomplete] Returning ${result.length} suggestions.`);

    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Autocomplete Error:', error);
    res.status(500).json({ success: false, message: 'Server error generating suggestions' });
  }
};

// @desc    Get single job listing
// @route   GET /api/job-search/:id
// @access  Private
exports.getJobListing = async (req, res) => {
  try {
    const job = await JobListing.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    
    // Check if the user has saved this job
    const saved = await SavedJob.findOne({ user: req.user.id, jobListing: req.params.id });

    res.status(200).json({
      success: true,
      data: job,
      isSaved: !!saved
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching job details.' });
  }
};

// @desc    Save/Unsave a job listing
// @route   POST /api/job-search/:id/save
// @access  Private
exports.toggleSaveJob = async (req, res) => {
  try {
    const jobListingId = req.params.id;
    const existingSave = await SavedJob.findOne({ user: req.user.id, jobListing: jobListingId });

    if (existingSave) {
      await existingSave.deleteOne();
      return res.status(200).json({ success: true, isSaved: false, message: 'Job removed from saved list' });
    } else {
      await SavedJob.create({ user: req.user.id, jobListing: jobListingId });
      return res.status(200).json({ success: true, isSaved: true, message: 'Job saved successfully' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error saving job.' });
  }
};

// @desc    Get all saved jobs for user
// @route   GET /api/job-search/saved
// @access  Private
exports.getSavedJobs = async (req, res) => {
  try {
    const savedJobs = await SavedJob.find({ user: req.user.id })
      .populate('jobListing')
      .sort({ dateSaved: -1 });

    // Filter out nulls in case a job listing was deleted
    const validSavedJobs = savedJobs.filter(sj => sj.jobListing);

    res.status(200).json({
      success: true,
      count: validSavedJobs.length,
      data: validSavedJobs
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching saved jobs.' });
  }
};

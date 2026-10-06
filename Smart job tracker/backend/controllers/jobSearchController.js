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
      skills = ''
    } = req.query;

    if (query) {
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
    // Do NOT fetch from external API during pagination. Read from MongoDB only.

    let dbQuery = { status: 'Active' };
    let sortObj = { postedDate: -1 };
    
    // 1. Strict Relevance Search
    // Instead of a broad $text search which treats space as OR, we use a strict $and regex search
    // to ensure ALL words in the user's query are present in highly relevant fields.
    if (query) {
      const escapeRegex = (text) => text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
      const words = query.trim().split(/\s+/).filter(w => w.length > 0);
      
      const andConditions = words.map(word => {
        // Use word boundaries \b to ensure "Java" doesn't match "JavaScript"
        const regex = new RegExp('\\b' + escapeRegex(word) + '\\b', 'i');
        return {
          $or: [
            { title: { $regex: regex } },
            { tags: { $regex: regex } },
            { jobCategory: { $regex: regex } }
          ]
        };
      });

      // Require all words to be found in the document (Strict Filtering)
      dbQuery.$and = andConditions;
      
      // Also apply $text search to calculate relevance scores (Intelligent Ranking)
      // The $text index weightings (title highest) will rank the strict results perfectly
      const expandedQuery = expandSearchQuery(query);
      dbQuery.$text = { $search: expandedQuery };
      sortObj = { score: { $meta: 'textScore' } };
    }

    // 2. Advanced Filters
    if (workMode) {
      dbQuery.workMode = { $regex: new RegExp(workMode, 'i') };
    }
    
    if (experienceLevel) {
      dbQuery.experienceLevel = { $regex: new RegExp(experienceLevel, 'i') };
    }
    
    if (jobType) {
      const typeRegex = new RegExp(jobType.replace('-', '.*'), 'i');
      if (dbQuery.$and) {
         dbQuery.$and.push({
           $or: [
             { description: { $regex: typeRegex } },
             { tags: { $regex: typeRegex } }
           ]
         });
      } else {
         dbQuery.$or = [
           { description: { $regex: typeRegex } },
           { tags: { $regex: typeRegex } }
         ];
      }
    }

    if (isInternal === 'true') {
      dbQuery.isInternal = true;
    }

    if (category) {
      const catRegex = new RegExp(category, 'i');
      if (dbQuery.$and) {
         dbQuery.$and.push({
           $or: [
             { tags: { $regex: catRegex } },
             { jobCategory: { $regex: catRegex } }
           ]
         });
      } else {
         dbQuery.$or = [
           { tags: { $regex: catRegex } },
           { jobCategory: { $regex: catRegex } }
         ];
      }
    }

    if (location) {
      dbQuery.location = { $regex: new RegExp(location, 'i') };
    }

    if (skills) {
      const skillsArray = skills.split(',').map(s => s.trim()).filter(s => s.length > 0);
      if (skillsArray.length > 0) {
        const skillsRegex = skillsArray.map(s => new RegExp(s.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&'), 'i'));
        // Require all selected skills
        if (!dbQuery.$and) dbQuery.$and = [];
        skillsRegex.forEach(regex => {
          dbQuery.$and.push({ tags: { $regex: regex } });
        });
      }
    }

    const skip = (pageNum - 1) * limitNum;
    let jobs = [];
    let total = 0;
    let isFallback = false;
    
    const executeQuery = async (queryObj, sortRules) => {
      const projection = queryObj.$text ? { score: { $meta: 'textScore' } } : {};
      
      const results = await JobListing.find(queryObj, projection)
        .sort(sortRules)
        .skip(skip)
        .limit(limitNum);
        
      const count = await JobListing.countDocuments(queryObj);
      return { results, count };
    };

    try {
      let { results, count } = await executeQuery(dbQuery, sortObj);
      jobs = results;
      total = count;

      // 3. Fallback logic: If no exact matches are found after strict filters, 
      // relax the filters and do a broader $text search to return "Similar Jobs"
      if (total === 0 && (query || experienceLevel || workMode)) {
        isFallback = true;
        let fallbackQuery = { status: 'Active' };
        
        // Relax the search: use $text search which ranks by relevance and treats spaces as OR
        if (query) {
          const expandedQuery = expandSearchQuery(query);
          fallbackQuery.$text = { $search: expandedQuery };
        }
        
        // Execute fallback with textScore sorting, intentionally omitting restrictive filters
        const fallbackSort = fallbackQuery.$text ? { score: { $meta: 'textScore' } } : { postedDate: -1 };
        const fallbackData = await executeQuery(fallbackQuery, fallbackSort);
        
        if (query && fallbackQuery.$text) {
          console.log('--- FALLBACK FILTER START ---');
          console.log('fallbackData.results length:', fallbackData.results.length);
          jobs = fallbackData.results.filter(j => {
            const score = j.get ? j.get('score') : (j._doc ? j._doc.score : j.score);
            console.log('Job:', j.title, 'Score:', score);
            return score >= 14;
          });
          console.log('Filtered jobs length:', jobs.length);
          total = jobs.length;
        } else {
          jobs = fallbackData.results;
          total = fallbackData.count;
        }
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
      // Ensure cachedJobs conforms to expected output structure if DB fails completely
      jobs = cachedJobs;
      total = cachedJobs.length;
    }

    const totalPages = Math.ceil(total / limitNum) || 1;
    res.status(200).json({
      success: true,
      isFallback,
      jobs: jobs,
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

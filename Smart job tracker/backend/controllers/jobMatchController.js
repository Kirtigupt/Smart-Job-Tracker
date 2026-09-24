const { OpenAI } = require('openai');
const JobListing = require('../models/JobListing');
const Resume = require('../models/Resume');
const SearchHistory = require('../models/SearchHistory');
const { deterministicExtract } = require('../utils/atsExtractor');
const { calculateDeterministicATS } = require('../utils/atsScoring');

// @desc    Analyze match score between a resume and a job listing
// @route   POST /api/job-match/analyze
// @access  Private
exports.analyzeMatch = async (req, res) => {
  try {
    const { resumeId, jobListingId } = req.body;

    const resume = await Resume.findOne({ _id: resumeId, user: req.user.id });
    if (!resume) return res.status(404).json({ message: 'Resume not found' });

    const job = await JobListing.findById(jobListingId);
    if (!job) return res.status(404).json({ message: 'Job Listing not found' });

    const jobText = `Target Job Role: ${job.title}\nTarget Job Description: ${job.description}\nRequirements: ${job.requirements.join(', ')}`;
    
    // Use the existing deterministic NLP extractor
    const extractedData = await deterministicExtract(resume.parsedText || JSON.stringify(resume), jobText);
    const aiFeedback = calculateDeterministicATS(resume.parsedText || JSON.stringify(resume), job.description || '', extractedData);

    res.status(200).json({
      success: true,
      matchPercentage: aiFeedback.score,
      matchingSkills: extractedData.skills,
      missingKeywords: aiFeedback.missingKeywords || [],
      breakdown: aiFeedback.breakdown
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during match analysis.' });
  }
};

// @desc    Generate Cover Letter
// @route   POST /api/job-match/cover-letter
// @access  Private
exports.generateCoverLetter = async (req, res) => {
  try {
    const { resumeId, jobListingId } = req.body;

    const resume = await Resume.findOne({ _id: resumeId, user: req.user.id });
    if (!resume) return res.status(404).json({ message: 'Resume not found' });

    const job = await JobListing.findById(jobListingId);
    if (!job) return res.status(404).json({ message: 'Job Listing not found' });

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey || apiKey === 'your_openai_api_key_here' || !apiKey.startsWith('sk-')) {
      return res.status(400).json({ message: 'OpenAI API key is not configured.' });
    }

    const openai = new OpenAI({ apiKey });
    const prompt = `You are an expert career coach writing a professional cover letter.
User Profile/Resume: ${resume.parsedText ? resume.parsedText.substring(0, 2000) : JSON.stringify(resume).substring(0, 2000)}
Job Target: ${job.title} at ${job.companyName}
Job Description: ${job.description.substring(0, 2000)}

Write a highly tailored, compelling, and professional cover letter (around 300 words). Do not include placeholder brackets like [Your Name], try to infer details from the resume or leave it naturally open.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.5,
      max_tokens: 600,
    });

    const coverLetterText = response.choices[0].message.content.trim();

    res.status(200).json({
      success: true,
      coverLetter: coverLetterText
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error generating cover letter.' });
  }
};

// @desc    Get recommended jobs based on user profile and search history
// @route   GET /api/job-match/recommendations
// @access  Private
exports.getRecommendations = async (req, res) => {
  try {
    // Basic recommendation logic: 
    // 1. Get recent searches
    const recentSearches = await SearchHistory.find({ user: req.user.id })
      .sort({ timestamp: -1 })
      .limit(3);
    
    let searchTerms = [];
    if (recentSearches.length > 0) {
      searchTerms = recentSearches.map(s => s.searchQuery).filter(Boolean);
    }

    // Default query if no history
    if (searchTerms.length === 0) {
      searchTerms.push('software');
    }

    // Search JobListing DB for matches
    const searchQuery = searchTerms.join(' ');
    const recommendedJobs = await JobListing.find({
      $text: { $search: searchQuery }
    }).limit(5).sort({ postedDate: -1 });

    res.status(200).json({
      success: true,
      data: recommendedJobs
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching recommendations.' });
  }
};

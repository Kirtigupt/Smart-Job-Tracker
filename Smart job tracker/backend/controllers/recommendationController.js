const Resume = require('../models/Resume');
const InterviewResult = require('../models/InterviewResult');
const Job = require('../models/Job');
const { OpenAI } = require('openai');

// Helper to use OpenAI for analyzing a specific job against user profile
const analyzeJobMatchWithAI = async (jobDesc, userProfile, apiKey) => {
  if (!apiKey || apiKey === 'your_openai_api_key_here' || !apiKey.startsWith('sk-')) {
    // Fallback logic
    return {
      matchScore: 75,
      matchedSkills: userProfile.skills.slice(0, 3),
      missingSkills: ["Some Advanced Concept"],
      atsCompatibility: 70,
      resumeImprovements: "Add more keywords related to the role.",
      interviewDifficulty: "Medium",
      whyMatches: "This job aligns with your core skills but requires some upskilling.",
      category: "Stretch"
    };
  }

  const openai = new OpenAI({ apiKey });
  const prompt = `You are an elite career coach and ATS system.
Analyze this user's profile against the following Job Description.

User Profile:
- Target Role: ${userProfile.targetRole}
- Skills: ${userProfile.skills.join(', ')}
- Missing/Weak ATS Keywords: ${userProfile.missingKeywords.join(', ')}
- Interview Weaknesses: ${userProfile.interviewWeaknesses.join(', ')}

Job Description Snippet:
${jobDesc.substring(0, 1500)}

Return STRICTLY a JSON object with the following keys:
- "matchScore": integer (0-100)
- "matchedSkills": array of strings (skills they have that the job needs)
- "missingSkills": array of strings (skills the job needs that they lack)
- "atsCompatibility": integer (0-100) (how well their current resume would pass an ATS for this specific job)
- "resumeImprovements": string (1 sentence actionable advice for their resume)
- "interviewDifficulty": string ("Low", "Medium", "High", "Very High")
- "whyMatches": string (2-3 sentences explaining exactly why this job is recommended or what they need to learn, referencing their specific background)
- "category": string (Must be exactly "High Match" if score >= 80, "Stretch" if 60-79, or "Dream" if < 60)

Do not return markdown, just raw JSON.`;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.2,
    });
    
    let content = response.choices[0].message.content.trim();
    content = content.replace(/^```json?\s*/i, '').replace(/\s*```$/i, '').trim();
    return JSON.parse(content);
  } catch (error) {
    console.error("AI Analysis Error", error);
    return null;
  }
};

exports.getRecommendations = async (req, res) => {
  try {
    const { role, location, remote, experience, minSalary } = req.query;
    
    // 1. Fetch User Data
    const latestResume = await Resume.findOne({ user: req.user._id }).sort('-createdAt');
    const latestInterview = await InterviewResult.findOne({ user: req.user._id }).sort('-createdAt');
    
    if (!latestResume) {
      return res.status(400).json({ message: 'Please upload or build a resume first.' });
    }

    const userProfile = {
      targetRole: role || latestResume.targetRole || 'Software Engineer',
      skills: latestResume.skills || [],
      missingKeywords: latestResume.missingKeywords || [],
      interviewWeaknesses: latestInterview?.weaknesses || []
    };

    // 2. Fetch from JSearch RapidAPI
    const rapidApiKey = process.env.RAPIDAPI_KEY;
    if (!rapidApiKey || rapidApiKey === 'your_rapidapi_key_here') {
      return res.status(503).json({ message: 'RAPIDAPI_KEY is missing. Cannot fetch live jobs.' });
    }

    // Build query string
    let searchQuery = `${userProfile.targetRole}`;
    if (location) searchQuery += ` in ${location}`;
    if (experience) searchQuery += ` ${experience}`;

    let jsearchUrl = `https://jsearch.p.rapidapi.com/search?query=${encodeURIComponent(searchQuery)}&page=1&num_pages=1`;
    if (remote === 'true') {
       jsearchUrl = `https://jsearch.p.rapidapi.com/search?query=${encodeURIComponent(searchQuery + ' remote')}&page=1&num_pages=1`;
    }

    const options = {
      method: 'GET',
      headers: {
        'X-RapidAPI-Key': rapidApiKey,
        'X-RapidAPI-Host': 'jsearch.p.rapidapi.com'
      }
    };

    const response = await fetch(jsearchUrl, options);
    const data = await response.json();

    if (!data.data) {
      return res.status(500).json({ message: 'Failed to fetch jobs from provider.' });
    }

    // 3. Filter Duplicates (already in user's Kanban board)
    const existingJobs = await Job.find({ user: req.user._id });
    const existingCompanyRoles = existingJobs.map(j => `${j.company.toLowerCase()}-${j.role.toLowerCase()}`);

    let activeJobs = data.data.filter(job => {
      // Exclude expired
      if (job.job_is_expired) return false;
      // Exclude already applied
      const key = `${job.employer_name.toLowerCase()}-${job.job_title.toLowerCase()}`;
      if (existingCompanyRoles.includes(key)) return false;
      
      // Filter by minSalary if provided
      if (minSalary && job.job_min_salary && job.job_min_salary < parseInt(minSalary)) return false;
      return true;
    });

    // Limit to top 10 for performance with OpenAI
    activeJobs = activeJobs.slice(0, 10);

    // 4. Run Matching Engine (AI Analysis) for each job
    const openAiKey = process.env.OPENAI_API_KEY;
    const recommendedJobs = [];

    // Run in parallel for speed
    const analysisPromises = activeJobs.map(async (job) => {
      const analysis = await analyzeJobMatchWithAI(job.job_description || job.job_title, userProfile, openAiKey);
      
      if (analysis) {
        return {
          id: job.job_id,
          title: job.job_title,
          company: job.employer_name,
          companyLogo: job.employer_logo,
          location: job.job_city ? `${job.job_city}, ${job.job_state || job.job_country}` : 'Remote/Unspecified',
          isRemote: job.job_is_remote,
          employmentType: job.job_employment_type,
          salary: job.job_min_salary ? `$${job.job_min_salary} - $${job.job_max_salary}` : 'Not Disclosed',
          applyLink: job.job_apply_link,
          postedAt: job.job_posted_at_datetime_utc,
          description: job.job_description,
          
          // Enhanced AI Fields
          matchScore: analysis.matchScore,
          matchedSkills: analysis.matchedSkills,
          missingSkills: analysis.missingSkills,
          atsCompatibility: analysis.atsCompatibility,
          resumeImprovements: analysis.resumeImprovements,
          interviewDifficulty: analysis.interviewDifficulty,
          whyMatches: analysis.whyMatches,
          category: analysis.category
        };
      }
      return null;
    });

    const results = await Promise.all(analysisPromises);
    const validResults = results.filter(r => r !== null).sort((a, b) => b.matchScore - a.matchScore);

    res.json(validResults);

  } catch (error) {
    console.error("Job Recommendation Error:", error);
    res.status(500).json({ error: error.message });
  }
};

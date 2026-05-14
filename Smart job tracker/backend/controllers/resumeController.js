const fs = require('fs');
const pdfParse = require('pdf-parse');
const Resume = require('../models/Resume');

// Smart local analysis when OpenAI key is not configured
const getMockFeedback = (resumeText) => {
  const text = resumeText.toLowerCase();

  // Score heuristics based on resume content
  let score = 45;
  if (text.includes('experience') || text.includes('work history')) score += 8;
  if (text.includes('education') || text.includes('university') || text.includes('college')) score += 6;
  if (text.includes('skills') || text.includes('technologies')) score += 6;
  if (text.includes('project') || text.includes('portfolio')) score += 6;
  if (text.length > 1500) score += 5;
  if (text.length > 3000) score += 4;
  let formattingScore = 50;
  if (text.includes('github') || text.includes('linkedin')) formattingScore += 20;
  if (text.includes('@') && (text.includes('.com') || text.includes('.in'))) formattingScore += 15; // email present
  if (text.match(/\d{4}/)) formattingScore += 15; // has years

  let experienceMatch = 40;
  if (text.includes('experience') || text.includes('work history')) experienceMatch += 30;
  if (text.match(/\d+%|\d+ percent|\d+ times|\d+x/)) experienceMatch += 30;

  let keywordOptimization = 50;
  if (text.length > 1500) keywordOptimization += 25;
  if (text.length > 3000) keywordOptimization += 20;

  let skillsMatch = 50;
  if (text.includes('skills') || text.includes('technologies')) skillsMatch += 25;
  if (text.includes('project') || text.includes('portfolio')) skillsMatch += 20;

  formattingScore = Math.min(formattingScore, 100);
  experienceMatch = Math.min(experienceMatch, 100);
  keywordOptimization = Math.min(keywordOptimization, 100);
  skillsMatch = Math.min(skillsMatch, 100);

  score = Math.floor((formattingScore + experienceMatch + keywordOptimization + skillsMatch) / 4);

  // Skill gap detection based on common tech skills
  const commonSkills = [
    'docker', 'kubernetes', 'aws', 'azure', 'gcp',
    'typescript', 'graphql', 'redis', 'postgresql',
    'ci/cd', 'system design', 'rest api', 'microservices'
  ];
  
  const skillsGap = commonSkills
    .filter(skill => !text.includes(skill))
    .slice(0, 6)
    .map(skill => ({ skill, importance: Math.floor(Math.random() * 3) + 7 })); // 7-9 importance
    
  const matchedSkills = commonSkills
    .filter(skill => text.includes(skill))
    .map(skill => ({ skill, importance: Math.floor(Math.random() * 3) + 7 }));


  // Section Analysis
  const sectionAnalysis = [];
  
  if (text.includes('project') || text.includes('portfolio')) {
    sectionAnalysis.push({ section: "Projects", status: "Good", comment: "Projects section is present." });
  } else {
    sectionAnalysis.push({ section: "Projects", status: "Missing", comment: "No projects section detected." });
  }

  if (text.includes('experience') || text.includes('work history')) {
    if (text.match(/\d+%|\d+ percent|\d+ times|\d+x/)) {
      sectionAnalysis.push({ section: "Experience", status: "Good", comment: "Experience section includes measurable achievements." });
    } else {
      sectionAnalysis.push({ section: "Experience", status: "Weak", comment: "Experience lacks measurable achievements (quantifiable metrics)." });
    }
  } else {
    sectionAnalysis.push({ section: "Experience", status: "Missing", comment: "No professional experience section found." });
  }

  if (text.includes('certification') || text.includes('certificate')) {
    sectionAnalysis.push({ section: "Certifications", status: "Good", comment: "Certifications are included." });
  } else {
    sectionAnalysis.push({ section: "Certifications", status: "Missing", comment: "Consider adding relevant certifications if applicable." });
  }

  if (text.includes('skills') || text.includes('technologies')) {
    sectionAnalysis.push({ section: "Skills", status: "Good", comment: "Skills section is well-defined." });
  } else {
    sectionAnalysis.push({ section: "Skills", status: "Missing", comment: "A dedicated skills section is missing." });
  }

  // Contextual suggestions
  const suggestions = [];
  if (!text.includes('summary') && !text.includes('objective')) {
    suggestions.push('Add a compelling professional summary at the top (2-3 lines) tailored to the role you\'re applying for.');
  }
  if (!text.match(/\d+%|\d+ percent|\d+ times|\d+x/)) {
    suggestions.push('Quantify your achievements with numbers (e.g., "Increased performance by 40%", "Managed a team of 5").');
  }
  if (!text.includes('github') && !text.includes('linkedin') && !text.includes('portfolio')) {
    suggestions.push('Add links to your GitHub, LinkedIn profile, or personal portfolio to showcase your work.');
  }
  suggestions.push('Use strong action verbs at the start of each bullet point: "Developed", "Architected", "Led", "Optimized", "Automated".');
  suggestions.push('Tailor your resume keywords to match the job description for better ATS match scores.');
  suggestions.push('Keep your resume to 1-2 pages. Use consistent formatting and a clean, single-column layout for best ATS compatibility.');

  return { 
    score, 
    breakdown: { skillsMatch, keywordOptimization, experienceMatch, formattingScore },
    sectionAnalysis,
    skillsGap, 
    matchedSkills,
    suggestions: suggestions.slice(0, 6) 
  };
};

// @desc    Upload resume and get AI feedback
// @route   POST /api/resume/analyze
// @access  Private
exports.analyzeResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a PDF or DOCX file.' });
    }

    // 1. Read and parse the file
    let resumeText = '';
    let htmlPreview = null;
    
    try {
      const dataBuffer = fs.readFileSync(req.file.path);
      const isDocx = req.file.originalname.toLowerCase().endsWith('.docx') || req.file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
      
      if (isDocx) {
        const mammoth = require('mammoth');
        const result = await mammoth.extractRawText({ buffer: dataBuffer });
        resumeText = result.value;
        const htmlResult = await mammoth.convertToHtml({ buffer: dataBuffer });
        htmlPreview = htmlResult.value;
      } else {
        const data = await pdfParse(dataBuffer);
        resumeText = data.text;
      }
    } catch (parseErr) {
      console.error('File parse error:', parseErr.message);
      // Cleanup
      if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: 'Could not read this file. Please ensure it is a valid text-based PDF or DOCX file.' });
    }

    if (!resumeText || resumeText.trim().length < 50) {
      if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: 'The file appears to be empty or image-based. Please upload a text-based resume.' });
    }

    let aiFeedback;

    // 2. Try OpenAI if a real API key is configured
    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey && apiKey !== 'your_openai_api_key_here' && apiKey.startsWith('sk-')) {
      try {
        const { OpenAI } = require('openai');
        const openai = new OpenAI({ apiKey });

        const prompt = `You are an expert ATS (Applicant Tracking System) analyst and senior career coach.
Carefully review the following resume and respond with a JSON object containing exactly these five keys:
- "score": integer from 0-100 representing overall ATS readiness.
- "breakdown": an object with four integer keys from 0-100: "skillsMatch", "keywordOptimization", "experienceMatch", "formattingScore".
- "sectionAnalysis": an array of objects checking for "Projects", "Experience", "Certifications", and "Skills". Each object must have "section" (string), "status" (string: "Good", "Weak", "Missing"), and "comment" (short string explaining why, e.g. "No measurable achievements").
- "skillsGap": array of objects { "skill": "string", "importance": integer 1-10 } listing important skills/technologies that are missing from the resume.
- "matchedSkills": array of objects { "skill": "string", "importance": integer 1-10 } listing important skills/technologies that are present in the resume.
- "suggestions": array of up to 6 specific, actionable strings to improve the resume.

Resume:
---
${resumeText.substring(0, 4500)}
---

Respond with ONLY valid JSON. No markdown. No extra text. Example format:
{"score": 72, "breakdown": {"skillsMatch": 85, "keywordOptimization": 72, "experienceMatch": 90, "formattingScore": 65}, "sectionAnalysis": [{"section": "Projects", "status": "Missing", "comment": "No projects found."}], "skillsGap": [{"skill": "Docker", "importance": 9}], "matchedSkills": [{"skill": "JavaScript", "importance": 8}], "suggestions": ["Add a professional summary."]}`;

        const response = await openai.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.4,
          max_tokens: 600,
        });

        const content = response.choices[0].message.content.trim();
        // Strip any accidental markdown code fences
        const jsonStr = content.replace(/^```json?\s*/i, '').replace(/\s*```$/i, '').trim();
        aiFeedback = JSON.parse(jsonStr);
      } catch (aiError) {
        console.warn('OpenAI failed, falling back to local analysis:', aiError.message);
        aiFeedback = getMockFeedback(resumeText);
      }
    } else {
      console.log('No OpenAI key — using smart local resume analysis.');
      aiFeedback = getMockFeedback(resumeText);
    }

    // Cleanup uploaded file
    if (fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    // Persist to database if authenticated
    let savedResume = null;
    if (req.user) {
      const count = await Resume.countDocuments({ user: req.user._id });
      savedResume = await Resume.create({
        user: req.user._id,
        fileName: req.file.originalname,
        version: count + 1,
        score: aiFeedback.score,
        breakdown: aiFeedback.breakdown,
        sectionAnalysis: aiFeedback.sectionAnalysis,
        skillsGap: aiFeedback.skillsGap,
        matchedSkills: aiFeedback.matchedSkills,
        suggestions: aiFeedback.suggestions,
        parsedText: resumeText
      });
    }

    return res.status(200).json({ 
      success: true, 
      feedback: aiFeedback,
      htmlPreview,
      parsedText: resumeText,
      resume: savedResume
    });

  } catch (error) {
    console.error('Resume Analysis Error:', error);
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    return res.status(500).json({ message: 'Server error during resume analysis. Please try again.' });
  }
};

// @desc    Get user resume analysis history
// @route   GET /api/resume/history
// @access  Private
exports.getResumeHistory = async (req, res) => {
  try {
    const history = await Resume.find({ user: req.user._id }).sort({ version: -1 });
    return res.status(200).json({ success: true, count: history.length, data: history });
  } catch (error) {
    console.error('Get Resume History Error:', error);
    return res.status(500).json({ message: 'Server error fetching resume history.' });
  }
};

// @desc    Delete a resume analysis version
// @route   DELETE /api/resume/:id
// @access  Private
exports.deleteResume = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) {
      return res.status(404).json({ message: 'Resume version not found.' });
    }

    if (resume.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized to delete this version.' });
    }

    await resume.deleteOne();
    return res.status(200).json({ success: true, message: 'Resume version deleted successfully.' });
  } catch (error) {
    console.error('Delete Resume Error:', error);
    return res.status(500).json({ message: 'Server error deleting resume version.' });
  }
};

// @desc    Get customized learning recommendations based on skills gaps
// @route   GET /api/resume/recommendations
// @access  Private
exports.getRecommendations = async (req, res) => {
  try {
    // 1. Fetch latest resume analysis for the user
    const latestResume = await Resume.findOne({ user: req.user.id }).sort({ createdAt: -1 });

    const skillDatabase = {
      docker: {
        courses: [
          { title: "Docker for Absolute Beginners", platform: "Udemy", duration: "4.5 hours", level: "Beginner", link: "https://www.udemy.com/course/docker-for-absolute-beginners/" },
          { title: "Docker and Kubernetes: The Complete Guide", platform: "Udemy", duration: "21 hours", level: "Intermediate", link: "https://www.udemy.com/course/docker-and-kubernetes-the-complete-guide/" }
        ],
        certifications: [
          { title: "Docker Certified Associate (DCA)", provider: "Mirantis", validity: "2 years", link: "https://www.mirantis.com/training/docker-certification/" }
        ],
        technologies: [
          { title: "Containerize a Node.js App", description: "Write multi-stage Dockerfiles to optimize production image sizes.", difficulty: "Easy" }
        ]
      },
      kubernetes: {
        courses: [
          { title: "Kubernetes for Developers", platform: "Coursera", duration: "12 hours", level: "Intermediate", link: "https://www.coursera.org/" },
          { title: "Certified Kubernetes Administrator (CKA) Prep", platform: "KodeKloud", duration: "18 hours", level: "Advanced", link: "https://kodekloud.com/" }
        ],
        certifications: [
          { title: "Certified Kubernetes Administrator (CKA)", provider: "CNCF", validity: "3 years", link: "https://www.cncf.io/certification/cka/" }
        ],
        technologies: [
          { title: "Deploy Microservices with Helm", description: "Package and orchestrate scalable deployments across distributed pods.", difficulty: "Hard" }
        ]
      },
      aws: {
        courses: [
          { title: "Ultimate AWS Certified Solutions Architect Associate", platform: "Udemy", duration: "27 hours", level: "Intermediate", link: "https://www.udemy.com/" },
          { title: "AWS Cloud Practitioner Essentials", platform: "AWS Skill Builder", duration: "6 hours", level: "Beginner", link: "https://skillbuilder.aws/" }
        ],
        certifications: [
          { title: "AWS Certified Solutions Architect – Associate", provider: "Amazon Web Services", validity: "3 years", link: "https://aws.amazon.com/certification/" }
        ],
        technologies: [
          { title: "Serverless Framework & AWS Lambda", description: "Build scalable APIs using event-driven stateless functions.", difficulty: "Medium" }
        ]
      },
      azure: {
        courses: [
          { title: "AZ-900: Microsoft Azure Fundamentals Prep", platform: "Microsoft Learn", duration: "8 hours", level: "Beginner", link: "https://learn.microsoft.com/" }
        ],
        certifications: [
          { title: "Microsoft Certified: Azure Fundamentals", provider: "Microsoft", validity: "Lifetime", link: "https://learn.microsoft.com/certifications/" }
        ],
        technologies: [
          { title: "Azure Functions & CI/CD pipeline", description: "Deploy automated function endpoints using Azure DevOps.", difficulty: "Medium" }
        ]
      },
      gcp: {
        courses: [
          { title: "Google Cloud Fundamentals: Core Infrastructure", platform: "Coursera", duration: "10 hours", level: "Beginner", link: "https://www.coursera.org/" }
        ],
        certifications: [
          { title: "Google Cloud Certified Associate Cloud Engineer", provider: "Google Cloud", validity: "2 years", link: "https://cloud.google.com/learn/certification/" }
        ],
        technologies: [
          { title: "Cloud Run Automated Deployments", description: "Host containerized stateless apps on fully managed GCP serverless instances.", difficulty: "Medium" }
        ]
      },
      typescript: {
        courses: [
          { title: "Understanding TypeScript", platform: "Udemy", duration: "15 hours", level: "Intermediate", link: "https://www.udemy.com/" },
          { title: "TypeScript Fast Crash Course", platform: "YouTube / FreeCodeCamp", duration: "2 hours", level: "Beginner", link: "https://www.freecodecamp.org/" }
        ],
        certifications: [
          { title: "OpenJS Node.js Application Developer (JSNAD)", provider: "Linux Foundation", validity: "3 years", link: "https://training.linuxfoundation.org/" }
        ],
        technologies: [
          { title: "Strict Type-Safe API Clients", description: "Implement shared generic types and interfaces between client state and REST payload schemas.", difficulty: "Medium" }
        ]
      },
      graphql: {
        courses: [
          { title: "GraphQL with React: The Complete Developers Guide", platform: "Udemy", duration: "13 hours", level: "Intermediate", link: "https://www.udemy.com/" }
        ],
        certifications: [
          { title: "Apollo GraphQL Associate Certification", provider: "Apollo", validity: "Lifetime", link: "https://www.apollographql.com/tutorials/" }
        ],
        technologies: [
          { title: "Apollo Client/Server Federation", description: "Optimize payloads and consolidate schemas across disparate microservice graphs.", difficulty: "Medium" }
        ]
      },
      redis: {
        courses: [
          { title: "Redis University: RU101 Introduction to Redis", platform: "Redis University", duration: "6 hours", level: "Beginner", link: "https://university.redis.com/" }
        ],
        certifications: [
          { title: "Redis Certified Developer", provider: "Redis Labs", validity: "2 years", link: "https://university.redis.com/certification/" }
        ],
        technologies: [
          { title: "Distributed Session & Cache Strategy", description: "Implement sub-millisecond API response caches and real-time TTL invalidation.", difficulty: "Easy" }
        ]
      },
      postgresql: {
        courses: [
          { title: "SQL and PostgreSQL: The Complete Developers Guide", platform: "Udemy", duration: "22 hours", level: "Intermediate", link: "https://www.udemy.com/" }
        ],
        certifications: [
          { title: "PostgreSQL Associate Certification", provider: "EDB", validity: "Lifetime", link: "https://www.enterprisedb.com/training/postgres-certification" }
        ],
        technologies: [
          { title: "Advanced Indexing & Connection Pooling", description: "Optimize costly join clauses and connection loads using PgBouncer and custom indexes.", difficulty: "Medium" }
        ]
      },
      "ci/cd": {
        courses: [
          { title: "GitHub Actions: The Complete Guide", platform: "Udemy", duration: "10 hours", level: "Intermediate", link: "https://www.udemy.com/" }
        ],
        certifications: [
          { title: "GitLab Certified CI/CD Specialist", provider: "GitLab", validity: "Lifetime", link: "https://about.gitlab.com/services/education/certification/" }
        ],
        technologies: [
          { title: "Automated Build, Test & Lint Pipelines", description: "Configure multi-job execution matrix triggers on pull requests to ensure strict test stability.", difficulty: "Medium" }
        ]
      },
      "system design": {
        courses: [
          { title: "Grokking Modern System Design Interview for Engineers & Managers", platform: "Educative", duration: "35 hours", level: "Advanced", link: "https://www.educative.io/" }
        ],
        certifications: [
          { title: "AWS Certified Advanced Networking / Solutions Architect", provider: "AWS", validity: "3 years", link: "https://aws.amazon.com/" }
        ],
        technologies: [
          { title: "Load Balancing & Horizontal Sharding", description: "Design fault-tolerant architectures utilizing round-robin relays and distributed databases.", difficulty: "Hard" }
        ]
      }
    };

    // Determine target skills to map
    let missingSkills = [];
    if (latestResume && latestResume.skillsGap && latestResume.skillsGap.length > 0) {
      missingSkills = latestResume.skillsGap.map(s => s.skill.toLowerCase());
    }

    // Default target skills if gap array is empty or no resume uploaded yet
    if (missingSkills.length === 0) {
      missingSkills = ['docker', 'aws', 'typescript', 'ci/cd', 'system design'];
    }

    // Populate recommendations arrays
    const courses = [];
    const certifications = [];
    const technologies = [];

    missingSkills.forEach(targetSkill => {
      // Find matching keys in skillDatabase safely
      const matchKey = Object.keys(skillDatabase).find(k => targetSkill.includes(k) || k.includes(targetSkill));
      if (matchKey) {
        const item = skillDatabase[matchKey];
        item.courses.forEach(c => courses.push({ ...c, targetSkill }));
        item.certifications.forEach(cert => certifications.push({ ...cert, targetSkill }));
        item.technologies.forEach(t => technologies.push({ ...t, targetSkill }));
      } else {
        // Generic fallback generator for unrecognized specific missing skills
        const capSkill = targetSkill.charAt(0).toUpperCase() + targetSkill.slice(1);
        courses.push({
          title: `Mastering ${capSkill} for Modern Development`,
          platform: "Coursera / Udemy",
          duration: "10 hours",
          level: "All Levels",
          link: `https://www.udemy.com/courses/search/?src=ukw&q=${encodeURIComponent(targetSkill)}`,
          targetSkill
        });
        technologies.push({
          title: `Implement ${capSkill} in Microservices`,
          description: `Integrate standard modular components to build fully interoperable ${capSkill} pipelines.`,
          difficulty: "Medium",
          targetSkill
        });
      }
    });

    // Remove direct duplicate title items
    const uniqueCourses = Array.from(new Map(courses.map(item => [item.title, item])).values());
    const uniqueCertifications = Array.from(new Map(certifications.map(item => [item.title, item])).values());
    const uniqueTechnologies = Array.from(new Map(technologies.map(item => [item.title, item])).values());

    return res.status(200).json({
      success: true,
      lastAnalyzed: latestResume ? latestResume.createdAt : null,
      skillsAnalyzed: missingSkills,
      recommendations: {
        courses: uniqueCourses,
        certifications: uniqueCertifications,
        technologies: uniqueTechnologies
      }
    });
  } catch (error) {
    console.error('Get Recommendations Error:', error);
    return res.status(500).json({ message: 'Server error fetching learning recommendations.' });
  }
};

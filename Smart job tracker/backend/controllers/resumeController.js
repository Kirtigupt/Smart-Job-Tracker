const fs = require('fs');
const pdfParse = require('pdf-parse');
const Resume = require('../models/Resume');
const ProgressMetric = require('../models/ProgressMetric');
const Roadmap = require('../models/Roadmap');

const { calculateDeterministicATS } = require('../utils/atsScoring');
const { deterministicExtract } = require('../utils/atsExtractor');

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

    const { jobRole = '', jobDescription = '' } = req.body;
    let targetText = '';
    if (jobRole || jobDescription) {
        targetText = `Target Job Role: ${jobRole}\nTarget Job Description: ${jobDescription}\n`;
    }

    // 1. 100% Deterministic Extraction & Scoring
    const extractedData = await deterministicExtract(resumeText, targetText);
    aiFeedback = calculateDeterministicATS(resumeText, jobDescription || '', extractedData);

    // 2. Optional AI Suggestions (Zero influence on score/extraction)
    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey && apiKey !== 'your_openai_api_key_here' && apiKey.startsWith('sk-')) {
      try {
        const { OpenAI } = require('openai');
        const openai = new OpenAI({ apiKey });
        
        const prompt = `You are an expert career coach. Read the resume and provide ONLY valid JSON with textual improvement suggestions. Do not extract skills or metrics.
- "missingKeywords": array of strings (suggested keywords missing based on the target role).
- "recommendedSkills": array of strings (skills they should learn).
- "strengths": array of 3-5 strings (what makes this resume stand out).
- "areasForImprovement": array of 3-5 strings (critical weaknesses).
- "optimizationSuggestions": array of 3-5 strings (actionable steps).
${targetText}
Resume:
${resumeText.substring(0, 4000)}
Respond with ONLY valid JSON.`;

        const response = await openai.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.4,
          max_tokens: 600,
        });

        const content = response.choices[0].message.content.trim();
        const jsonStr = content.replace(/^```json?\s*/i, '').replace(/\s*```$/i, '').trim();
        const suggestions = JSON.parse(jsonStr);
        aiFeedback = { ...aiFeedback, ...suggestions };
      } catch (err) {
        console.warn('AI suggestions failed, using deterministic output only:', err.message);
      }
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
        fileName: req.file ? req.file.originalname : 'Document',
        version: count + 1,
        score: aiFeedback.score,
        roleMatchScore: aiFeedback.roleMatchScore,
        healthScore: aiFeedback.healthScore,
        breakdown: aiFeedback.breakdown,
        calculationLogs: aiFeedback.calculationLogs || [],
        missingKeywords: aiFeedback.missingKeywords || [],
        recommendedSkills: aiFeedback.recommendedSkills || [],
        strengths: aiFeedback.strengths || [],
        areasForImprovement: aiFeedback.areasForImprovement || [],
        optimizationSuggestions: aiFeedback.optimizationSuggestions || [],
        sectionCompleteness: aiFeedback.sectionCompleteness || [],
        parsedText: resumeText,
        jobRole: req.body.jobRole || '',
        jobDescription: req.body.jobDescription || ''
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

// @desc    Duplicate an existing resume
// @route   POST /api/resume/:id/duplicate
// @access  Private
exports.duplicateResume = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) {
      return res.status(404).json({ message: 'Resume not found.' });
    }

    if (resume.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized to duplicate this resume.' });
    }

    // Create a new resume object by converting to JS object and removing _id
    const resumeObj = resume.toObject();
    delete resumeObj._id;
    delete resumeObj.createdAt;
    delete resumeObj.updatedAt;

    resumeObj.fileName = 'Copy of ' + (resumeObj.fileName || 'Resume');
    
    const newResume = await Resume.create(resumeObj);
    return res.status(201).json({ success: true, data: newResume });
  } catch (error) {
    console.error('Duplicate Resume Error:', error);
    return res.status(500).json({ message: 'Server error duplicating resume.' });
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

// @desc    Build, save and analyze a resume from JSON
// @route   POST /api/resume/build
// @access  Private
exports.buildAndAnalyzeResume = async (req, res) => {
  try {
    const { personalInfo, education, experience, projects, skills, certifications, achievements, leadership, interests, template, settings, analyze, targetCompany, targetRole } = req.body;

    const count = await Resume.countDocuments({ user: req.user._id });
    const targetText = targetRole || targetCompany ? `Targeting: ${targetRole || 'Any Role'} at ${targetCompany || 'Any Company'}` : '';

    // Convert structured data to text for analysis
    let resumeText = `${personalInfo?.fullName || ''} ${personalInfo?.summary || ''}\n`;
    if (skills) {
      if (Array.isArray(skills)) {
        resumeText += `Skills: ${skills.join(', ')}\n`;
      } else if (typeof skills === 'object') {
        resumeText += `Skills: ${Object.values(skills).filter(Boolean).join(', ')}\n`;
      } else {
        resumeText += `Skills: ${skills}\n`;
      }
    }
    if (experience) {
      experience.forEach(exp => {
        resumeText += `${exp.role} at ${exp.company} (${exp.duration}): ${exp.description}\n`;
      });
    }
    if (projects) {
      projects.forEach(proj => {
        resumeText += `${proj.title} (${proj.techStack}): ${proj.description}\n`;
      });
    }
    if (education) {
      education.forEach(ed => {
        resumeText += `${ed.degree} from ${ed.institution}\n`;
      });
    }

    let aiFeedback = {
      score: 0,
      breakdown: { skillsMatch: 0, keywordOptimization: 0, experienceMatch: 0, formattingScore: 0 },
      sectionAnalysis: [],
      skillsGap: [],
      matchedSkills: [],
      suggestions: []
    };

    if (analyze && resumeText.trim().length > 50) {
      const { targetRole = '' } = req.body;

      // 1. 100% Deterministic Extraction & Scoring
      const targetText = targetRole ? `Target Job Role: ${targetRole}\n` : '';
      const extractedData = await deterministicExtract(resumeText, targetText);
      aiFeedback = calculateDeterministicATS(resumeText, targetRole, extractedData);

      // 2. Optional AI Suggestions (Zero influence on score/extraction)
      const apiKey = process.env.OPENAI_API_KEY;
      if (apiKey && apiKey !== 'your_openai_api_key_here' && apiKey.startsWith('sk-')) {
        try {
          const { OpenAI } = require('openai');
          const openai = new OpenAI({ apiKey });
          
          const prompt = `You are an expert career coach. Read the resume and provide ONLY valid JSON with textual improvement suggestions. Do not extract skills or metrics.
- "missingKeywords": array of strings (suggested keywords missing).
- "recommendedSkills": array of strings (skills they should learn).
- "strengths": array of 3-5 strings (what makes this resume stand out).
- "areasForImprovement": array of 3-5 strings (critical weaknesses).
- "optimizationSuggestions": array of 3-5 strings (actionable steps).
${targetText}
Resume:
${resumeText.substring(0, 4000)}
Respond with ONLY valid JSON.`;

          const response = await openai.chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.4,
            max_tokens: 600,
          });

          const content = response.choices[0].message.content.trim();
          const jsonStr = content.replace(/^```json?\s*/i, '').replace(/\s*```$/i, '').trim();
          const suggestions = JSON.parse(jsonStr);
          aiFeedback = { ...aiFeedback, ...suggestions };
        } catch (err) {
          console.warn('AI suggestions failed, using deterministic output only:', err.message);
        }
      }
    }

    // Save to DB
    const savedResume = await Resume.create({
        user: req.user._id,
        fileName: req.file ? req.file.originalname : 'Document',
        version: count + 1,
        score: aiFeedback.score,
        roleMatchScore: aiFeedback.roleMatchScore,
        healthScore: aiFeedback.healthScore,
        breakdown: aiFeedback.breakdown,
        calculationLogs: aiFeedback.calculationLogs || [],
        missingKeywords: aiFeedback.missingKeywords || [],
        recommendedSkills: aiFeedback.recommendedSkills || [],
        strengths: aiFeedback.strengths || [],
        areasForImprovement: aiFeedback.areasForImprovement || [],
        optimizationSuggestions: aiFeedback.optimizationSuggestions || [],
        sectionCompleteness: aiFeedback.sectionCompleteness || [],
        isBuilt: true,
        personalInfo,
        education,
        experience,
        projects,
        skills,
        certifications,
        achievements,
        leadership,
        interests,
        settings,
        template,
        targetCompany,
        targetRole,
        parsedText: resumeText,
        jobRole: req.body.jobRole || targetRole || '',
        jobDescription: req.body.jobDescription || ''
      });

    res.status(201).json(savedResume);
  } catch (error) {
    console.error('Build Resume Error:', error);
    res.status(500).json({ message: 'Server error saving built resume.' });
  }
};

// @desc    Generate professional summary using AI
// @route   POST /api/resume/generate-summary
// @access  Private
exports.generateSummary = async (req, res) => {
  try {
    const { role, skills } = req.body;
    if (!role) {
      return res.status(400).json({ message: 'Role is required to generate a summary.' });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey && apiKey !== 'your_openai_api_key_here' && apiKey.startsWith('sk-')) {
      try {
        const { OpenAI } = require('openai');
        const openai = new OpenAI({ apiKey });
        
        const response = await openai.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: 'You are an expert technical resume writer. Generate a highly professional, ATS-friendly, 3-sentence summary for a software engineer.' },
            { role: 'user', content: `Generate a professional summary for a ${role} with skills in ${skills || 'various modern technologies'}. Focus on driving impact, building scalable systems, and collaborating in fast-paced environments.` }
          ],
          temperature: 0.7,
        });

        return res.status(200).json({ summary: response.choices[0].message.content.trim() });
      } catch (err) {
        console.warn('OpenAI generation failed for summary, using fallback.', err.message);
      }
    }

    // Local Fallback Algorithm
    const skillList = skills ? skills.split(',').map(s => s.trim()).slice(0, 3).join(', ') : 'modern tech stacks';
    const fallbackSummary = `Results-driven ${role} with expertise in building and scaling high-performance applications using ${skillList}. Proven track record of delivering robust software solutions, optimizing system latency, and driving impactful business outcomes in agile environments. Highly skilled at collaborating with cross-functional teams to translate complex requirements into scalable architectural designs.`;
    
    return res.status(200).json({ summary: fallbackSummary });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error generating summary.' });
  }
};

// @desc    Generate professional bullet points using AI
// @route   POST /api/resume/generate-bullet-points
// @access  Private
exports.generateBulletPoints = async (req, res) => {
  try {
    const { description, role } = req.body;
    if (!description) {
      return res.status(400).json({ message: 'Description is required to generate bullet points.' });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey && apiKey !== 'your_openai_api_key_here' && apiKey.startsWith('sk-')) {
      try {
        const { OpenAI } = require('openai');
        const openai = new OpenAI({ apiKey });
        
        const response = await openai.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: 'You are an expert technical resume writer. Re-write the following raw description into 3 highly professional, ATS-friendly bullet points using the STAR method (Situation, Task, Action, Result). Start each bullet point with a strong action verb (e.g., Architected, Spearheaded, Optimized) and include quantifiable metrics where appropriate. Do not use markdown like bold text, just plain bullet points starting with •.' },
            { role: 'user', content: `Role: ${role || 'Software Engineer'}\nRaw Description: ${description}` }
          ],
          temperature: 0.7,
        });

        return res.status(200).json({ bulletPoints: response.choices[0].message.content.trim() });
      } catch (err) {
        console.warn('OpenAI generation failed for bullet points, using fallback.', err.message);
      }
    }

    // Local Fallback Algorithm
    const fallbackBullets = [
      `• Spearheaded the development of key features for the ${role || 'engineering'} team, improving overall system efficiency.`,
      `• Architected scalable solutions that addressed core business requirements, reducing operational overhead by 20%.`,
      `• Collaborated with cross-functional teams to integrate modern APIs, enhancing user experience and driving product adoption.`
    ].join('\n');
    
    return res.status(200).json({ bulletPoints: fallbackBullets });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error generating bullet points.' });
  }
};

// @desc    Get a single resume by ID
// @route   GET /api/resume/:id
// @access  Private
exports.getResumeById = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }
    // Check if user owns the resume
    if (resume.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    res.status(200).json(resume);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching resume.' });
  }
};

// @desc    Update an existing resume
// @route   PUT /api/resume/:id
// @access  Private
exports.updateResume = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }
    // Check if user owns the resume
    if (resume.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const { personalInfo, education, experience, projects, skills, certifications, achievements, leadership, interests, settings, template, status, targetCompany, targetRole } = req.body;

    if (personalInfo) resume.personalInfo = personalInfo;
    if (education) resume.education = education;
    if (experience) resume.experience = experience;
    if (projects) resume.projects = projects;
    if (skills) resume.skills = skills;
    if (certifications) resume.certifications = certifications;
    if (achievements) resume.achievements = achievements;
    if (leadership) resume.leadership = leadership;
    if (interests) resume.interests = interests;
    if (settings) resume.settings = settings;
    if (template) resume.template = template;
    if (status) resume.status = status;
    if (targetCompany !== undefined) resume.targetCompany = targetCompany;
    if (targetRole !== undefined) resume.targetRole = targetRole;

    const updatedResume = await resume.save();
    res.status(200).json(updatedResume);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating resume.' });
  }
};

// @desc    Analyze raw resume text (used by Builder)
// @route   POST /api/resume/analyze-text
// @access  Private
exports.analyzeResumeText = async (req, res) => {
  try {
    const { resumeText, jobRole, jobDescription } = req.body;

    if (!resumeText || resumeText.trim().length < 50) {
      return res.status(400).json({ message: 'Resume text is too short or empty.' });
    }

    let aiFeedback;

    let targetText = '';
    if (jobRole || jobDescription) {
        targetText = `Target Job Role: ${jobRole}\nTarget Job Description: ${jobDescription}\n`;
    }

    // 1. 100% Deterministic Extraction & Scoring
    const extractedData = await deterministicExtract(resumeText, targetText);
    aiFeedback = calculateDeterministicATS(resumeText, jobDescription || '', extractedData);

    // 2. Optional AI Suggestions (Zero influence on score/extraction)
    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey && apiKey !== 'your_openai_api_key_here' && apiKey.startsWith('sk-')) {
      try {
        const { OpenAI } = require('openai');
        const openai = new OpenAI({ apiKey });
        const prompt = `You are an expert career coach. Read the resume and provide ONLY valid JSON with textual improvement suggestions. Do not extract skills or metrics.
- "missingKeywords": array of strings (suggested keywords missing).
- "recommendedSkills": array of strings (skills they should learn).
- "strengths": array of 3-5 strings (what makes this resume stand out).
- "areasForImprovement": array of 3-5 strings (critical weaknesses).
- "optimizationSuggestions": array of 3-5 strings (actionable steps).
${targetText}
Resume:
${resumeText.substring(0, 4000)}
Respond with ONLY valid JSON.`;
        
        const response = await openai.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.4,
          max_tokens: 600,
        });
        
        const content = response.choices[0].message.content.trim();
        const jsonStr = content.replace(/^```json?\s*/i, '').replace(/\s*```$/i, '').trim();
        const suggestions = JSON.parse(jsonStr);
        aiFeedback = { ...aiFeedback, ...suggestions };
      } catch (err) {
        console.warn('AI suggestions failed, using deterministic output only:', err.message);
      }
    }

    return res.status(200).json({ 
      success: true, 
      feedback: aiFeedback,
      parsedText: resumeText
    });

  } catch (error) {
    console.error('Resume Text Analysis Error:', error);
    return res.status(500).json({ message: 'Server error during resume analysis.' });
  }
};

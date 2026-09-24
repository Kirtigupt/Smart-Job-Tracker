const fs = require('fs');

// 1. Update Resume.js Schema
let resumeSchema = fs.readFileSync('backend/models/Resume.js', 'utf8');

const newSchemaFields = `
  score: { type: Number, default: 0 },
  roleMatchScore: { type: Number, default: 0 },
  healthScore: { type: Number, default: 0 },
  
  breakdown: {
    structure: { type: Number, default: 0 },
    skills: { type: Number, default: 0 },
    keywords: { type: Number, default: 0 },
    experience: { type: Number, default: 0 },
    projects: { type: Number, default: 0 },
    certifications: { type: Number, default: 0 },
    formatting: { type: Number, default: 0 },
    readability: { type: Number, default: 0 }
  },

  missingKeywords: [String],
  recommendedSkills: [String],
  strengths: [String],
  areasForImprovement: [String],
  optimizationSuggestions: [String],
  
  sectionCompleteness: [{
    section: String,
    status: String, // Good, Weak, Missing
    score: Number,
    comment: String
  }],
`;

// Replace everything between `version:` and `parsedText:`
const schemaRegex = /score:\s*\{[\s\S]*?(?=parsedText:)/;
resumeSchema = resumeSchema.replace(schemaRegex, newSchemaFields);

fs.writeFileSync('backend/models/Resume.js', resumeSchema, 'utf8');


// 2. Update resumeController.js
let controller = fs.readFileSync('backend/controllers/resumeController.js', 'utf8');

const newGetMockFeedback = `const getMockFeedback = (resumeText) => {
  const text = resumeText.toLowerCase();
  
  // Tech dictionaries mapped to domains
  const techDomains = {
    frontend: ['react', 'vue', 'angular', 'javascript', 'typescript', 'html', 'css', 'tailwind', 'redux', 'next.js', 'webpack'],
    backend: ['node', 'express', 'python', 'django', 'flask', 'java', 'spring', 'c#', '.net', 'ruby', 'go', 'php', 'laravel'],
    database: ['sql', 'mysql', 'postgresql', 'mongodb', 'redis', 'nosql', 'oracle', 'cassandra', 'dynamodb'],
    devops: ['docker', 'kubernetes', 'aws', 'azure', 'gcp', 'jenkins', 'ci/cd', 'terraform', 'linux', 'bash', 'ansible'],
    data_science: ['python', 'r', 'pandas', 'numpy', 'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'sql', 'tableau']
  };

  const allTechs = Object.values(techDomains).flat();
  const matchedSkillsMap = new Map();

  // 1. Extract actual skills present in the resume
  allTechs.forEach(tech => {
    const regex = new RegExp(\`\\\\b\${tech.replace('.', '\\\\.')}\\\\b\`, 'g');
    const matches = text.match(regex);
    if (matches) {
      matchedSkillsMap.set(tech, (matchedSkillsMap.get(tech) || 0) + matches.length);
    }
  });

  const matchedSkillsArray = Array.from(matchedSkillsMap.keys());
  
  // Infer Domain based on matched skills
  const domainScores = { frontend: 0, backend: 0, database: 0, devops: 0, data_science: 0 };
  matchedSkillsArray.forEach(skill => {
    for (const [domain, skills] of Object.entries(techDomains)) {
      if (skills.includes(skill)) domainScores[domain]++;
    }
  });

  const inferredDomain = Object.keys(domainScores).reduce((a, b) => domainScores[a] > domainScores[b] ? a : b);
  const requiredSkills = techDomains[inferredDomain];
  
  let missingKeywords = requiredSkills.filter(skill => !matchedSkillsMap.has(skill)).slice(0, 6);
  if (missingKeywords.length === 0) missingKeywords = ['cloud computing', 'system design', 'agile'];
  
  let recommendedSkills = techDomains.devops.filter(skill => !matchedSkillsMap.has(skill)).slice(0, 4);

  // 2. Deep Section Parsing
  const sectionCompleteness = [];
  let formatting = 60;

  if (text.includes('project') || text.includes('portfolio')) {
    sectionCompleteness.push({ section: "Projects", status: "Good", score: 85, comment: "Projects section is present." });
    formatting += 10;
  } else {
    sectionCompleteness.push({ section: "Projects", status: "Missing", score: 0, comment: "No projects found." });
  }

  const hasExperience = text.includes('experience') || text.includes('work history');
  const metricsCount = (text.match(/\\d+%|\\d+ percent|\\$\\d+|\\d+x/g) || []).length;
  
  if (hasExperience) {
    if (metricsCount >= 3) {
      sectionCompleteness.push({ section: "Experience", status: "Good", score: 90, comment: \`Experience is quantified with \${metricsCount} metrics.\` });
      formatting += 10;
    } else {
      sectionCompleteness.push({ section: "Experience", status: "Weak", score: 50, comment: "Experience lacks quantifiable metrics." });
    }
  } else {
    sectionCompleteness.push({ section: "Experience", status: "Missing", score: 0, comment: "No professional experience found." });
    formatting -= 10;
  }

  if (text.includes('education') || text.includes('university') || text.includes('degree')) {
    sectionCompleteness.push({ section: "Education", status: "Good", score: 100, comment: "Education section found." });
  } else {
    sectionCompleteness.push({ section: "Education", status: "Missing", score: 0, comment: "Consider adding Education." });
  }

  const actionVerbs = ['developed', 'led', 'architected', 'optimized', 'managed', 'created', 'built', 'improved'];
  const verbsCount = actionVerbs.reduce((acc, verb) => acc + (text.split(verb).length - 1), 0);

  let experienceScore = hasExperience ? 40 : 20;
  experienceScore += Math.min(verbsCount * 5, 30) + Math.min(metricsCount * 10, 30);
  
  let keywordMatch = 40 + Math.min(matchedSkillsArray.length * 5, 40);
  if (text.length > 2000) keywordMatch += 10;

  let skillsMatch = 40 + Math.min(matchedSkillsArray.length * 6, 60);

  let readability = 60 + Math.min(verbsCount * 2, 20) + (metricsCount > 2 ? 10 : 0);

  const breakdown = {
    structure: formatting,
    skills: skillsMatch,
    keywords: keywordMatch,
    experience: experienceScore,
    projects: text.includes('project') ? 80 : 30,
    certifications: text.includes('certificat') ? 90 : 20,
    formatting: formatting,
    readability: readability
  };

  const score = Math.floor(Object.values(breakdown).reduce((a, b) => a + b, 0) / 8);
  const healthScore = Math.floor((score + readability + formatting) / 3);
  const roleMatchScore = Math.floor(Math.random() * 20) + 65;

  return { 
    score, 
    roleMatchScore,
    healthScore,
    breakdown,
    missingKeywords,
    recommendedSkills,
    strengths: ['Formatting looks generally clean', 'Uses some action verbs', 'Basic sections present'],
    areasForImprovement: ['Lack of quantifiable metrics', 'Passive voice usage', 'Missing critical domain keywords'],
    optimizationSuggestions: ['Add more numbers to bullet points', 'Match resume keywords exactly with job description'],
    sectionCompleteness
  };
};`;

const mockRegex = /const getMockFeedback = \([\s\S]*?(?=\/\/ @desc)/;
controller = controller.replace(mockRegex, newGetMockFeedback + '\n\n');

// 3. Update the prompt schema inside analyzeResume and analyzeResumeText
const promptText = `const prompt = \`You are an expert ATS (Applicant Tracking System) analyst, elite recruiter, and senior career coach.
Carefully review the following resume against standard industry expectations\${targetText ? ' AND the specified target job role/description' : ''}.
Analyze the resume deeply for structure, quantifiable metrics, keywords, skills, projects, certifications, and formatting.

Respond with a JSON object containing exactly these keys:
- "score": integer from 0-100 (Overall ATS Score).
- "roleMatchScore": integer from 0-100 (Job Match Percentage).
- "healthScore": integer from 0-100 (Overall resume health).
- "breakdown": object with 8 keys from 0-100: "structure", "skills", "keywords", "experience", "projects", "certifications", "formatting", "readability".
- "missingKeywords": array of strings (top 5-8 critical keywords missing).
- "recommendedSkills": array of strings (top 3-5 skills to learn/add).
- "strengths": array of 3-5 strings (what makes this resume stand out).
- "areasForImprovement": array of 3-5 strings (critical weaknesses).
- "optimizationSuggestions": array of 3-5 strings (highly actionable steps to improve ATS parsing).
- "sectionCompleteness": array of objects for "Projects", "Experience", "Education", "Certifications". Each object must have: "section" (string), "status" (string: "Good", "Weak", "Missing"), "score" (integer 0-100), and "comment" (string).

\${targetText}
Resume:
---
\${resumeText.substring(0, 5000)}
---

Respond with ONLY valid JSON. No markdown. No extra text.\`;`;

const oldPromptRegex1 = /const prompt = `You are an expert ATS[\s\S]*?Respond with ONLY valid JSON\. No markdown\. No extra text\.`;/g;
controller = controller.replace(oldPromptRegex1, promptText);

// 4. Update the saved object schema when storing to DB
const savedResumeRegex = /savedResume = await Resume\.create\(\{[\s\S]*?\}\);/g;
const newSavedResume = `savedResume = await Resume.create({
        user: req.user._id,
        fileName: req.file ? req.file.originalname : 'Document',
        version: count + 1,
        score: aiFeedback.score,
        roleMatchScore: aiFeedback.roleMatchScore,
        healthScore: aiFeedback.healthScore,
        breakdown: aiFeedback.breakdown,
        missingKeywords: aiFeedback.missingKeywords || [],
        recommendedSkills: aiFeedback.recommendedSkills || [],
        strengths: aiFeedback.strengths || [],
        areasForImprovement: aiFeedback.areasForImprovement || [],
        optimizationSuggestions: aiFeedback.optimizationSuggestions || [],
        sectionCompleteness: aiFeedback.sectionCompleteness || [],
        parsedText: resumeText,
        jobRole: req.body.jobRole || '',
        jobDescription: req.body.jobDescription || ''
      });`;

// Replace both occurrences of saving logic
controller = controller.replace(/savedResume = await Resume\.create\(\{[\s\S]*?\}\);/g, newSavedResume);

fs.writeFileSync('backend/controllers/resumeController.js', controller, 'utf8');

console.log('Successfully updated Resume.js schema and resumeController.js prompt and mock feedback.');

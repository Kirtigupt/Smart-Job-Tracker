const fs = require('fs');
const path = require('path');

const utilsDir = 'backend/utils';
if (!fs.existsSync(utilsDir)) {
  fs.mkdirSync(utilsDir, { recursive: true });
}

// 1. Create atsScoring.js
const atsScoringCode = `
/**
 * Flesch-Kincaid Readability Formula
 * 206.835 - 1.015 * (Total Words / Total Sentences) - 84.6 * (Total Syllables / Total Words)
 */
function calculateReadability(text) {
  if (!text || text.length === 0) return 0;
  
  const sentences = text.split(/[.!?]+/).filter(Boolean).length || 1;
  const words = text.split(/\\s+/).filter(Boolean);
  const wordCount = words.length || 1;
  
  let syllableCount = 0;
  words.forEach(word => {
    word = word.toLowerCase().replace(/[^a-z]/g, '');
    if (word.length <= 3) {
      syllableCount += 1;
      return;
    }
    word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
    word = word.replace(/^y/, '');
    const syllables = word.match(/[aeiouy]{1,2}/g);
    syllableCount += syllables ? syllables.length : 1;
  });

  const score = 206.835 - 1.015 * (wordCount / sentences) - 84.6 * (syllableCount / wordCount);
  // Scale score to 0-100 where 60-70 is standard plain english
  let scaledScore = Math.max(0, Math.min(100, score));
  return Math.floor(scaledScore);
}

/**
 * Deterministic keyword matching using simple overlap and frequency
 */
function calculateKeywordMatch(resumeText, jdText, extractedSkills = []) {
  if (!jdText) return { score: 70, matched: [] }; // Baseline if no JD
  
  const cleanJD = jdText.toLowerCase().replace(/[^a-z0-9\\s]/g, '');
  const cleanResume = resumeText.toLowerCase();
  
  const jdWords = new Set(cleanJD.split(/\\s+/).filter(w => w.length > 3));
  
  let matchedCount = 0;
  const matchedSkills = [];
  
  extractedSkills.forEach(skill => {
    if (cleanJD.includes(skill.toLowerCase())) {
      matchedCount++;
      matchedSkills.push(skill);
    }
  });

  let rawScore = Math.min(100, (matchedCount / Math.max(1, extractedSkills.length)) * 100 + 30);
  return {
    score: Math.floor(rawScore),
    matched: matchedSkills
  };
}

/**
 * Formatting Check based on raw text abnormalities
 */
function checkFormatting(text) {
  let score = 90; // Default good
  const lines = text.split('\\n');
  let emptyLines = 0;
  let strangeCharacters = (text.match(/[^a-zA-Z0-9\\s.,!?()-]/g) || []).length;
  
  lines.forEach(line => {
    if (line.trim() === '') emptyLines++;
  });

  // Too many strange characters usually means table/image parsing failed
  if (strangeCharacters > 50) score -= 20;
  // Too many empty lines usually means column parsing failed
  if (emptyLines / lines.length > 0.4) score -= 15;
  // Text too short
  if (text.length < 500) score -= 30;

  return Math.max(0, score);
}

/**
 * Master Deterministic Scoring Function
 */
exports.calculateDeterministicATS = function(resumeText, jdText, aiExtractedData) {
  const text = resumeText.toLowerCase();
  
  // 1. Readability
  const readabilityScore = calculateReadability(resumeText);
  
  // 2. Formatting
  const formattingScore = checkFormatting(resumeText);
  
  // 3. Skills Match
  const totalSkills = (aiExtractedData.skills || []).length;
  const skillsScore = totalSkills > 15 ? 100 : Math.floor((totalSkills / 15) * 100);
  
  // 4. Keyword Match (against JD)
  const kwData = calculateKeywordMatch(resumeText, jdText, aiExtractedData.skills || []);
  const keywordScore = kwData.score;
  
  // 5. Experience (Action verbs + metrics)
  const metricsCount = (aiExtractedData.metrics || []).length;
  const verbsCount = (aiExtractedData.actionVerbs || []).length;
  let experienceScore = 30; // base points
  experienceScore += Math.min(metricsCount * 10, 40); // up to 40 pts for metrics
  experienceScore += Math.min(verbsCount * 3, 30); // up to 30 pts for verbs
  
  // 6. Projects & Certs
  const hasProjects = text.includes('project');
  const hasCerts = text.includes('certificat');
  const projectsScore = hasProjects ? 85 : 20;
  const certificationsScore = hasCerts ? 90 : 30;
  
  // Section Completeness
  const sectionCompleteness = [
    { section: "Experience", status: metricsCount > 2 ? "Good" : text.includes('experience') ? "Weak" : "Missing", score: experienceScore, comment: \`Found \${metricsCount} quantifiable metrics.\` },
    { section: "Projects", status: hasProjects ? "Good" : "Missing", score: projectsScore, comment: hasProjects ? "Projects section found." : "Add a projects section." },
    { section: "Education", status: text.includes('education') || text.includes('degree') ? "Good" : "Missing", score: text.includes('education') ? 100 : 0, comment: "Education check." }
  ];

  // Averages
  const structureScore = Math.floor((formattingScore + readabilityScore) / 2);
  
  const breakdown = {
    structure: structureScore,
    skills: skillsScore,
    keywords: keywordScore,
    experience: experienceScore,
    projects: projectsScore,
    certifications: certificationsScore,
    formatting: formattingScore,
    readability: readabilityScore
  };

  const score = Math.floor(Object.values(breakdown).reduce((a, b) => a + b, 0) / 8);
  const healthScore = Math.floor((structureScore + readabilityScore + formattingScore) / 3);
  
  // Role Match is heavily influenced by keywords and skills
  let roleMatchScore = Math.floor((keywordScore * 0.6) + (skillsScore * 0.4));
  if (!jdText) roleMatchScore = score; // fallback if no JD provided

  return {
    score,
    roleMatchScore,
    healthScore,
    breakdown,
    missingKeywords: aiExtractedData.missingKeywords || [],
    recommendedSkills: aiExtractedData.recommendedSkills || [],
    strengths: aiExtractedData.strengths || ["Action verbs used", "Basic structure found"],
    areasForImprovement: aiExtractedData.areasForImprovement || ["Add more quantifiable metrics"],
    optimizationSuggestions: aiExtractedData.optimizationSuggestions || ["Tailor resume to job description"],
    sectionCompleteness
  };
};
`;

fs.writeFileSync('backend/utils/atsScoring.js', atsScoringCode, 'utf8');

// 2. Update resumeController.js
let controller = fs.readFileSync('backend/controllers/resumeController.js', 'utf8');

// Add import
if (!controller.includes('atsScoring')) {
   controller = controller.replace("const { OpenAI } = require('openai');", "const { OpenAI } = require('openai');\nconst { calculateDeterministicATS } = require('../utils/atsScoring');");
}

// Update the AI Prompt to strictly extract entities instead of guessing scores
const newPrompt = `const prompt = \`You are an expert AI Data Extractor for an Applicant Tracking System.
Read the following resume\${targetText ? ' AND the specified target job role/description' : ''}.

Extract the raw data requested. DO NOT GUESS SCORES OUT OF 100. Provide STRICTLY valid JSON with these EXACT keys:
- "skills": array of strings (all hard technical skills found in resume).
- "metrics": array of strings (every quantifiable metric or number found, e.g. "Increased sales by 40%").
- "actionVerbs": array of strings (strong verbs used at the start of sentences, e.g. "Developed", "Architected").
- "missingKeywords": array of strings (critical keywords missing based on the job description/role).
- "recommendedSkills": array of strings (skills they should learn).
- "strengths": array of 3-5 strings (what makes this resume stand out).
- "areasForImprovement": array of 3-5 strings (critical weaknesses).
- "optimizationSuggestions": array of 3-5 strings (actionable steps to improve ATS parsing).

\${targetText}
Resume:
---
\${resumeText.substring(0, 5000)}
---
\`;`;

const oldPromptRegex = /const prompt = `You are an expert ATS.*?No markdown\. No extra text\.`;/s;
controller = controller.replace(oldPromptRegex, newPrompt);


// Update where AI response is handled (both in analyzeResume and analyzeResumeText)
// Replace the mapping of aiFeedback to deterministic scoring
const parseRegex = /const aiFeedback = JSON\.parse\(jsonStr\);/g;
controller = controller.replace(parseRegex, `const aiExtractedData = JSON.parse(jsonStr);
      const aiFeedback = calculateDeterministicATS(resumeText, req.body.jobDescription || req.body.jobRole || '', aiExtractedData);`);


// We also need to update the fallback getMockFeedback to just return extracted data so the ATS Scorer can handle it consistently.
const mockRegex = /const getMockFeedback = \([\s\S]*?\};/s;
const newMockFeedback = `const getMockFeedback = (resumeText) => {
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

  allTechs.forEach(tech => {
    const regex = new RegExp(\`\\\\b\${tech.replace('.', '\\\\.')}\\\\b\`, 'g');
    const matches = text.match(regex);
    if (matches) {
      matchedSkillsMap.set(tech, (matchedSkillsMap.get(tech) || 0) + matches.length);
    }
  });

  const matchedSkillsArray = Array.from(matchedSkillsMap.keys());
  const metrics = text.match(/\\d+%|\\d+ percent|\\$\\d+|\\d+x/g) || [];
  const actionVerbs = text.match(/\\b(developed|led|architected|optimized|managed|created|built|improved)\\b/g) || [];

  return { 
    skills: matchedSkillsArray,
    metrics: metrics,
    actionVerbs: actionVerbs,
    missingKeywords: ['cloud computing', 'system design', 'agile'],
    recommendedSkills: ['docker', 'aws'],
    strengths: ['Formatting looks generally clean', 'Basic sections present'],
    areasForImprovement: ['Lack of quantifiable metrics', 'Passive voice usage'],
    optimizationSuggestions: ['Add more numbers to bullet points', 'Match resume keywords exactly with job description']
  };
};`;

controller = controller.replace(mockRegex, newMockFeedback);

// Now, update the fallback catch block to run the ATS scorer over the mock data
const fallbackCatchRegex = /let aiFeedback = getMockFeedback\(resumeText\);/g;
controller = controller.replace(fallbackCatchRegex, `let mockData = getMockFeedback(resumeText);
      let aiFeedback = calculateDeterministicATS(resumeText, req.body.jobDescription || req.body.jobRole || '', mockData);`);


fs.writeFileSync('backend/controllers/resumeController.js', controller, 'utf8');
console.log("Successfully implemented Production-Grade Deterministic ATS scoring");

const fs = require('fs');

// 1. Update resumeRoutes.js
let routesContent = fs.readFileSync('backend/routes/resumeRoutes.js', 'utf8');
if (!routesContent.includes('/analyze-text')) {
  routesContent = routesContent.replace(
    /router\.post\('\/analyze',\s*protect,\s*upload\.single\('resume'\),\s*analyzeResume\);/,
    "router.post('/analyze', protect, upload.single('resume'), analyzeResume);\nrouter.post('/analyze-text', protect, require('../controllers/resumeController').analyzeResumeText);"
  );
  fs.writeFileSync('backend/routes/resumeRoutes.js', routesContent, 'utf8');
  console.log('Updated resumeRoutes.js');
}

// 2. Update resumeController.js
let controllerContent = fs.readFileSync('backend/controllers/resumeController.js', 'utf8');

// Replace getMockFeedback to return new fields
const mockFeedbackMatch = /const getMockFeedback = \(resumeText\) => \{([\s\S]*?)return \{\s*score,[\s\S]*?suggestions: suggestions\.slice\(0, 6\)\s*\};\n\};/;
const newMockFeedbackReturn = `return { 
    score, 
    breakdown: { skillsMatch, keywordOptimization, experienceMatch, formattingScore },
    sectionAnalysis,
    skillsGap, 
    matchedSkills,
    suggestions: suggestions.slice(0, 6),
    strengths: ['Clear formatting', 'Action verbs used', 'Some metrics included'],
    weaknesses: ['Missing job-specific keywords', 'Could quantify more achievements'],
    roleMatchScore: Math.floor(Math.random() * 20) + 60
  };
};`;
controllerContent = controllerContent.replace(mockFeedbackMatch, (match, p1) => {
    return match.replace(/return \{\s*score,[\s\S]*?suggestions: suggestions\.slice\(0, 6\)\s*\};\n\};/, newMockFeedbackReturn);
});

// Update the analyzeResume to accept jobRole, jobDescription and use the advanced prompt
const promptRegex = /const prompt = `You are an expert ATS \([\s\S]*?const jsonStr = content\.replace\(\/\^```json\?\\s\*\/\i, ''\)\.replace\(\/\\s\*```\$\/\i, ''\)\.trim\(\);\s*aiFeedback = JSON\.parse\(jsonStr\);/i;

const newPromptCode = `const { jobRole = '', jobDescription = '' } = req.body;
        
        let targetText = '';
        if (jobRole || jobDescription) {
            targetText = \`Target Job Role: \${jobRole}\\nTarget Job Description: \${jobDescription}\\n\`;
        }

        const prompt = \`You are an expert ATS (Applicant Tracking System) analyst, recruiter, and senior career coach.
Carefully review the following resume against standard industry expectations\${targetText ? ' AND the specified target job role/description' : ''}.
Respond with a JSON object containing exactly these keys:
- "score": integer from 0-100 representing overall ATS readiness and quality.
- "breakdown": an object with four integer keys from 0-100: "skillsMatch", "keywordOptimization", "experienceMatch", "formattingScore".
- "sectionAnalysis": an array of objects checking for "Projects", "Experience", "Certifications", and "Skills". Each object must have "section" (string), "status" (string: "Good", "Weak", "Missing"), and "comment" (short string explaining why).
- "skillsGap": array of objects { "skill": "string", "importance": integer 1-10 } listing critical skills/keywords that are missing from the resume.
- "matchedSkills": array of objects { "skill": "string", "importance": integer 1-10 } listing important skills/keywords that are present in the resume.
- "strengths": array of 3-5 strings highlighting the strongest points of this resume (e.g. quantifiable metrics, strong action verbs, highly relevant experience).
- "weaknesses": array of 2-4 strings highlighting critical weaknesses (e.g. passive language, lack of metrics, missing core keywords).
- "roleMatchScore": integer from 0-100 representing how well this resume matches the target job role or standard software engineering expectations if no role is provided.
- "suggestions": array of up to 6 specific, actionable strings to improve the resume.

\${targetText}
Resume:
---
\${resumeText.substring(0, 5000)}
---

Respond with ONLY valid JSON. No markdown. No extra text.\`;

        const response = await openai.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.3,
          max_tokens: 1000,
        });

        const content = response.choices[0].message.content.trim();
        const jsonStr = content.replace(/^\`\`\`json?\\s*/i, '').replace(/\\s*\`\`\`$/i, '').trim();
        aiFeedback = JSON.parse(jsonStr);`;

controllerContent = controllerContent.replace(promptRegex, newPromptCode);

// Update Resume.create to store new fields in analyzeResume
const createMatch = /savedResume = await Resume\.create\(\{\s*user: req\.user\._id,\s*fileName: req\.file\.originalname,([\s\S]*?)parsedText: resumeText\s*\}\);/;
const newCreate = `savedResume = await Resume.create({
        user: req.user._id,
        fileName: req.file.originalname,
$1parsedText: resumeText,
        jobRole: req.body.jobRole || '',
        jobDescription: req.body.jobDescription || '',
        strengths: aiFeedback.strengths || [],
        weaknesses: aiFeedback.weaknesses || [],
        roleMatchScore: aiFeedback.roleMatchScore || 0
      });`;
controllerContent = controllerContent.replace(createMatch, newCreate);


// Add analyzeResumeText controller method
if (!controllerContent.includes('exports.analyzeResumeText = async')) {
  const analyzeResumeTextStr = `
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

    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey && apiKey !== 'your_openai_api_key_here' && apiKey.startsWith('sk-')) {
      try {
        const { OpenAI } = require('openai');
        const openai = new OpenAI({ apiKey });

        let targetText = '';
        if (jobRole || jobDescription) {
            targetText = \`Target Job Role: \${jobRole}\\nTarget Job Description: \${jobDescription}\\n\`;
        }

        const prompt = \`You are an expert ATS (Applicant Tracking System) analyst, recruiter, and senior career coach.
Carefully review the following resume against standard industry expectations\${targetText ? ' AND the specified target job role/description' : ''}.
Respond with a JSON object containing exactly these keys:
- "score": integer from 0-100 representing overall ATS readiness and quality.
- "breakdown": an object with four integer keys from 0-100: "skillsMatch", "keywordOptimization", "experienceMatch", "formattingScore".
- "sectionAnalysis": an array of objects checking for "Projects", "Experience", "Certifications", and "Skills". Each object must have "section" (string), "status" (string: "Good", "Weak", "Missing"), and "comment" (short string explaining why).
- "skillsGap": array of objects { "skill": "string", "importance": integer 1-10 } listing critical skills/keywords that are missing from the resume.
- "matchedSkills": array of objects { "skill": "string", "importance": integer 1-10 } listing important skills/keywords that are present in the resume.
- "strengths": array of 3-5 strings highlighting the strongest points of this resume (e.g. quantifiable metrics, strong action verbs, highly relevant experience).
- "weaknesses": array of 2-4 strings highlighting critical weaknesses (e.g. passive language, lack of metrics, missing core keywords).
- "roleMatchScore": integer from 0-100 representing how well this resume matches the target job role or standard software engineering expectations if no role is provided.
- "suggestions": array of up to 6 specific, actionable strings to improve the resume.

\${targetText}
Resume:
---
\${resumeText.substring(0, 5000)}
---

Respond with ONLY valid JSON. No markdown. No extra text.\`;

        const response = await openai.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.3,
          max_tokens: 1000,
        });

        const content = response.choices[0].message.content.trim();
        const jsonStr = content.replace(/^\`\`\`json?\\s*/i, '').replace(/\\s*\`\`\`$/i, '').trim();
        aiFeedback = JSON.parse(jsonStr);
      } catch (aiError) {
        console.warn('OpenAI failed, falling back to local analysis:', aiError.message);
        aiFeedback = getMockFeedback(resumeText);
      }
    } else {
      aiFeedback = getMockFeedback(resumeText);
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
`;
  controllerContent += analyzeResumeTextStr;
}

fs.writeFileSync('backend/controllers/resumeController.js', controllerContent, 'utf8');
console.log('Updated resumeController.js');

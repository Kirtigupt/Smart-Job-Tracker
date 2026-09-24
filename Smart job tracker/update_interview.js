const fs = require('fs');

let content = fs.readFileSync('backend/controllers/interviewController.js', 'utf8');

if(!content.includes('const CompanyQuestion = require')) {
    content = content.replace("const QuestionSet = require('../models/QuestionSet');", "const QuestionSet = require('../models/QuestionSet');\nconst CompanyQuestion = require('../models/CompanyQuestion');\nconst Company = require('../models/Company');");
}

// Replace generateQuestions
const regex = /exports\.generateQuestions = async \(req, res\) => \{([\s\S]*?)(?=\nexports\.evaluateAnswers)/;

const newGenerateQuestions = `exports.generateQuestions = async (req, res) => {
  try {
    const { role, experience, techStack, numQuestions = 10, targetCompany, resumeId } = req.body;

    let resumeContext = '';
    let resume = null;
    if (resumeId) {
      resume = await Resume.findById(resumeId);
      if (resume && resume.parsedText) {
        resumeContext = \`\\nCANDIDATE RESUME CONTEXT (Use this to ask highly personalized questions about their specific projects and experience):\\n\${resume.parsedText.substring(0, 3000)}\\n\`;
      }
    }

    // --- HYBRID QUESTION ENGINE ---
    // 1. Fetch hardcoded DB questions if a targetCompany is provided
    let dbQuestions = [];
    if (targetCompany) {
      const companyRecord = await Company.findOne({ name: { $regex: new RegExp('^' + targetCompany + '$', 'i') } });
      if (companyRecord) {
        dbQuestions = await CompanyQuestion.find({ companyId: companyRecord._id, role: { $regex: new RegExp(role, 'i') } }).limit(20);
      }
    }

    const getDbQs = (category, limit) => {
      const qs = dbQuestions.filter(q => q.category === category).slice(0, limit);
      return qs.map(q => ({
        question: q.question,
        difficulty: q.difficulty,
        hint: q.expectedAnswer || 'Think about the core concepts.',
        company: targetCompany,
        sourceType: 'Company Question',
        originalId: q._id
      }));
    };

    const parsedNumQuestions = parseInt(numQuestions, 10) || 10;
    const aiSlotsPerCategory = Math.max(2, parsedNumQuestions - 2); // Reserve slots for DB questions

    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey && apiKey !== 'your_openai_api_key_here' && apiKey.startsWith('sk-')) {
      const { OpenAI } = require('openai');
      const openai = new OpenAI({ apiKey });

      const companyContext = targetCompany ? \`Specifically target interview patterns and questions frequently asked at \${targetCompany}. If generating questions for this company, tag them appropriately.\` : 'Provide real-world, commonly asked interview questions.';

      const prompt = \`You are an expert technical interviewer for top tech companies.
      Generate exactly \${aiSlotsPerCategory} highly personalized interview questions per category for a \${experience} level \${role}.
      \${resumeContext ? 'IMPORTANT: Generate "Resume-Based Question" items specifically referencing their projects/experience.' : ''}
      \${companyContext}

      Format your response EXACTLY as a JSON object with four keys: "technical", "hr", "behavioral", and "systemDesign".
      Each key must contain an array of exactly \${aiSlotsPerCategory} objects.
      Each object must have exactly these keys:
      - "question" (string)
      - "difficulty" (string: "Easy", "Medium", or "Hard")
      - "hint" (string: a short hint)
      - "sourceType" (string: Must be exactly "Resume-Based Question" if it references their resume, or "AI Follow-Up Question" if generic)

      \${resumeContext}
      Respond with ONLY valid JSON. Do not use markdown backticks.\`;

      const response = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        max_tokens: 3000,
      });

      const content = response.choices[0].message.content.trim();
      const jsonStr = content.replace(/^\`\`\`json?\\s*/i, '').replace(/\\s*\`\`\`$/i, '').trim();
      let parsed = JSON.parse(jsonStr);

      // Merge DB questions with AI questions
      const finalQuestions = {
        technical: [...getDbQs('technical', 3), ...(parsed.technical || [])].slice(0, parsedNumQuestions),
        hr: [...getDbQs('hr', 2), ...(parsed.hr || [])].slice(0, parsedNumQuestions),
        behavioral: [...getDbQs('behavioral', 2), ...(parsed.behavioral || [])].slice(0, parsedNumQuestions),
        systemDesign: [...getDbQs('systemDesign', 2), ...(parsed.systemDesign || [])].slice(0, parsedNumQuestions)
      };

      const newQuestionSet = new QuestionSet({
        role,
        experience,
        techStack,
        technical: finalQuestions.technical,
        hr: finalQuestions.hr,
        behavioral: finalQuestions.behavioral,
        systemDesign: finalQuestions.systemDesign
      });

      await newQuestionSet.save();
      return res.status(200).json({ success: true, data: newQuestionSet });
    } else {
      // Fallback
      const baseTech = ["Explain closures in JavaScript.", "What is the difference between SQL and NoSQL?", "How does React Virtual DOM work?", "Write an algorithm to reverse a linked list.", "Explain RESTful API principles.", "What are microservices?"];
      const baseHr = ["Tell me about yourself.", "Why should we hire you?", "Where do you see yourself in 5 years?", "What are your salary expectations?", "Why are you leaving your current job?"];
      const baseBehavioral = ["Describe a time you failed.", "How do you handle conflict with a coworker?", "Tell me about a time you worked under pressure.", "Describe a situation where you showed leadership.", "How do you adapt to new technologies?"];
      const baseSystem = ["Design a URL shortener.", "Design an e-commerce platform.", "How would you scale a web application?", "Design a chat application.", "Explain caching strategies."];

      const generateMockItems = (arr, limit, category) => {
        const dbQs = getDbQs(category, 2);
        const aiQs = arr.sort(() => 0.5 - Math.random()).slice(0, limit - dbQs.length).map(q => ({
          question: q, difficulty: "Medium", hint: "Think critically.", company: targetCompany || "Tech Co", sourceType: "AI Follow-Up Question"
        }));
        return [...dbQs, ...aiQs];
      };

      const newQuestionSet = new QuestionSet({
        role, experience, techStack,
        technical: generateMockItems(baseTech, parsedNumQuestions, 'technical'),
        hr: generateMockItems(baseHr, parsedNumQuestions, 'hr'),
        behavioral: generateMockItems(baseBehavioral, parsedNumQuestions, 'behavioral'),
        systemDesign: generateMockItems(baseSystem, parsedNumQuestions, 'systemDesign')
      });
      await newQuestionSet.save();
      return res.status(200).json({ success: true, data: newQuestionSet });
    }
  } catch (error) {
    console.error('Error generating questions:', error);
    res.status(500).json({ message: 'Server error generating questions.' });
  }
};`;

content = content.replace(regex, () => newGenerateQuestions + '\n');
fs.writeFileSync('backend/controllers/interviewController.js', content, 'utf8');
console.log('Successfully updated interviewController.js');

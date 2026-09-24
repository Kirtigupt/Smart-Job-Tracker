const { GoogleGenAI } = require('@google/genai');
const QuestionSet = require('../models/QuestionSet');
const CompanyQuestion = require('../models/CompanyQuestion');
const Company = require('../models/Company');
const InterviewResult = require('../models/InterviewResult');
const Resume = require('../models/Resume');
const Roadmap = require('../models/Roadmap');

// Initialize Gemini client if key is available
const ai = process.env.GEMINI_API_KEY ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }) : null;

exports.generateQuestions = async (req, res) => {
  try {
    const { role, experience, techStack, type, interviewStyle, targetCompany, resumeId } = req.body;
    const numQuestions = 10;
    
    let hybridQuestions = [];
    let companyAttributedCount = 0;
    let genericCuratedCount = 0;
    let aiCount = 0;
    let queryLog = "";
    
    // Check if targetCompany exists and attempt to fetch verified questions
    if (targetCompany) {
      const companyRecord = await Company.findOne({ name: new RegExp(`^${targetCompany}$`, 'i') });
      if (companyRecord) {
        const query = {
          companyId: companyRecord._id,
          isCompanyAttributed: true,
          isVerified: true
        };
        queryLog = `db.companyquestions.find({\n  "companyId": ObjectId("${companyRecord._id}"),\n  "isCompanyAttributed": true,\n  "isVerified": true\n})`;
        let dbQuestions = await CompanyQuestion.find(query).limit(15);
        dbQuestions = dbQuestions.sort(() => 0.5 - Math.random()).slice(0, numQuestions - 3);
        
        dbQuestions.forEach(q => {
          hybridQuestions.push({
            question: q.question,
            difficulty: q.difficulty,
            hint: q.expectedAnswer || 'Think about the core concepts.',
            company: targetCompany,
            sourceType: 'Verified Company Question',
            originalId: q._id
          });
          companyAttributedCount++;
        });
      }
    }
    
    // Calculate boolean flag
    const isPreparationMode = targetCompany && companyAttributedCount === 0;

    // Tier 2: Fill gaps with Generic Curated Questions
    if (hybridQuestions.length < numQuestions - 3) {
      const remainingForGeneric = (numQuestions - 3) - hybridQuestions.length;
      let genericQs = await CompanyQuestion.find({
        isCompanyAttributed: false,
        isVerified: true
      }).limit(30);
      
      genericQs = genericQs.sort(() => 0.5 - Math.random()).slice(0, remainingForGeneric);
      
      genericQs.forEach(q => {
        hybridQuestions.push({
          question: q.question,
          difficulty: q.difficulty,
          hint: q.expectedAnswer || 'Think about the core concepts.',
          company: targetCompany || interviewStyle || 'General',
          sourceType: 'Curated Dataset Question',
          originalId: q._id
        });
        genericCuratedCount++;
      });
    }

    let resumeContext = '';
    let resumeQuestionsNeeded = 0;
    let completedNodesContext = '';
    if (resumeId) {
      const resume = await Resume.findById(resumeId);
      if (resume && resume.parsedText) {
        resumeContext = `\nCANDIDATE RESUME CONTEXT:\n${resume.parsedText.substring(0, 3000)}\n`;
        // Only ask for resume questions if we have room
        resumeQuestionsNeeded = Math.min(3, numQuestions - hybridQuestions.length);
        
        if (resume.user) {
          const roadmap = await Roadmap.findOne({ user: resume.user });
          if (roadmap && roadmap.completedNodes && roadmap.completedNodes.length > 0) {
            completedNodesContext = `\nCRITICAL CONTEXT: The candidate has VERIFIED mastery of the following topics: [${roadmap.completedNodes.join(', ')}]. Please generate at least 1 difficult question to test these verified skills.\n`;
          }
        }
      }
    }

    const remainingNeeded = numQuestions - hybridQuestions.length - resumeQuestionsNeeded;
    
    // Priority 3: AI Generation for Resume and Gap Filling
    if ((resumeQuestionsNeeded > 0 || remainingNeeded > 0) && ai) {
      let companyContext = '';
      if (targetCompany) {
        companyContext = `Target Company: ${targetCompany}. Match their specific interview style, difficulty, and standard questions.`;
      } else if (interviewStyle) {
        companyContext = `Interview Style: ${interviewStyle}. Match this specific interview style, difficulty, and standard questions.`;
      }
      
      const typeContext = type ? `Interview Type: ${type}. Ensure all questions strictly align with this specific round.` : 'Interview Type: General Technical.';

      const prompt = `You are a Senior Technical Recruiter and Interviewer at a top tier company.
      Generate exactly ${resumeQuestionsNeeded + remainingNeeded} highly realistic interview questions for a ${experience} level ${role}.
      ${companyContext}
      ${typeContext}
      ${completedNodesContext}
      
      ${resumeContext ? `IMPORTANT: Generate exactly ${resumeQuestionsNeeded} questions specifically based on their attached resume. Label their sourceType as "Resume-Based AI Question".` : ''}
      Generate exactly ${remainingNeeded} questions to fill the gap. Label their sourceType as "AI Follow-Up Question".
      
      Format your response EXACTLY as a JSON array of objects. Do not use markdown backticks. Do not include any other text.
      Each object must have exactly these keys:
      - "question" (string: the actual question to ask)
      - "difficulty" (string: "Easy", "Medium", "Hard")
      - "hint" (string: a short hint)
      - "sourceType" (string: must be "Resume-Based AI Question" or "AI Follow-Up Question")
      
      JSON Array format: [{ "question": "...", "difficulty": "...", "hint": "...", "sourceType": "..." }]`;

      try {
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-pro',
          contents: prompt,
          config: {
              temperature: 0.7,
              responseMimeType: "application/json"
          }
        });

        const jsonStr = response.text;
        let parsedAIQuestions = JSON.parse(jsonStr);
        
        parsedAIQuestions.forEach(q => {
          hybridQuestions.push({
            question: q.question,
            difficulty: q.difficulty || 'Medium',
            hint: q.hint || 'No hint provided.',
            company: targetCompany || interviewStyle || 'General',
            sourceType: q.sourceType || 'AI Follow-Up Question'
          });
          aiCount++;
        });
      } catch (err) {
        console.error("AI Generation failed during hybrid fallback:", err);
      }
    }

    // Fallback if both DB and AI fail to reach 10
    while (hybridQuestions.length < numQuestions) {
      hybridQuestions.push({
        question: `Mock Question ${hybridQuestions.length + 1} for ${interviewStyle || 'Tech Co'}`,
        difficulty: 'Medium',
        hint: 'Think out loud.',
        company: interviewStyle || 'General',
        sourceType: 'AI Follow-Up Question'
      });
      aiCount++;
    }

    // Shuffle the final hybrid array
    hybridQuestions = hybridQuestions.sort(() => 0.5 - Math.random());

    const newQuestionSet = new QuestionSet({
      role, experience, techStack,
      technical: hybridQuestions,
      companyAttributedCount: companyAttributedCount,
      genericCuratedCount: genericCuratedCount,
      aiQuestionCount: aiCount
    });

    await newQuestionSet.save();
    return res.status(200).json({ success: true, data: newQuestionSet, isPreparationMode, queryLog });
  } catch (error) {
    console.error('Error generating questions:', error);
    res.status(500).json({ message: 'Server error generating questions.' });
  }
};

exports.evaluateAnswers = async (req, res) => {
  const { answers } = req.body;

  if (!answers || !Array.isArray(answers)) {
    return res.status(400).json({ error: 'Invalid answers array.' });
  }

  try {
    if (ai) {
      const prompt = `Evaluate the following interview answers provided by a candidate.
      Answers payload: ${JSON.stringify(answers)}
      
      Return a strictly formatted JSON object with the following structure:
      {
        "overallScore": 85,
        "technicalScore": 80,
        "communicationScore": 90,
        "confidenceScore": 85,
        "strengths": ["Clear communication", "Good understanding of fundamentals"],
        "weaknesses": ["Lacked depth in system design", "Missed edge cases"],
        "missingConcepts": ["Load balancing details", "Database sharding"],
        "weakTopics": ["System Design", "Dynamic Programming"],
        "idealAnswer": "A comprehensive example of how they should have answered...",
        "summary": "You did a solid job overall, but..."
      }
      Do not include markdown blocks. Just valid JSON.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: prompt,
        config: {
            temperature: 0.3,
            responseMimeType: "application/json"
        }
      });

      const evaluationData = JSON.parse(response.text);
      return res.json(evaluationData);
    } else {
      // Smart Fallback
      const mockEvaluation = {
        overallScore: 0,
        technicalScore: 0,
        communicationScore: 0,
        confidenceScore: 0,
        hiringRecommendation: "Needs Improvement",
        strengths: [],
        weaknesses: [],
        missingConcepts: [],
        weakTopics: ["Data Structures", "Algorithms"],
        questionAnalysis: [],
        idealAnswer: "In a real interview, an ideal response incorporates the STAR method and clearly outlines assumptions and technical tradeoffs.",
        summary: "This is a local evaluation because the AI API key is missing. Add GEMINI_API_KEY to your .env to unlock full AI evaluations."
      };

      let totalScore = 0;
      answers.forEach((ans) => {
        const text = (ans.answer || "").toLowerCase();
        const wordCount = text.split(/\s+/).filter(w => w.length > 0).length;
        let score = 50; 
        if (wordCount > 40) score += 25;
        else if (wordCount > 20) score += 15;
        else if (wordCount < 5) score -= 30;

        score = Math.max(10, Math.min(100, score));
        totalScore += score;
      });

      const averageScore = answers.length > 0 ? Math.floor(totalScore / answers.length) : 0;
      mockEvaluation.overallScore = averageScore;
      mockEvaluation.technicalScore = Math.max(10, Math.min(100, averageScore + 5));
      mockEvaluation.communicationScore = Math.max(10, Math.min(100, averageScore - 5));
      mockEvaluation.confidenceScore = averageScore;

      res.json(mockEvaluation);
    }
  } catch (error) {
    console.error('Error evaluating answers:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.saveResult = async (req, res) => {
  try {
    const { role, overallScore, technicalScore, communicationScore, confidenceScore, strengths, weaknesses, weakTopics, feedback } = req.body;
    
    const newResult = new InterviewResult({
      user: req.user._id,
      role: role || 'Software Engineer',
      overallScore: overallScore || 0,
      technicalScore: technicalScore || 0,
      communicationScore: communicationScore || 0,
      confidenceScore: confidenceScore || 0,
      strengths: strengths || [],
      weaknesses: weaknesses || [],
      feedback: feedback || ''
    });

    await newResult.save();
    
    // Background task to inject weak topics into roadmap
    if (weakTopics && weakTopics.length > 0) {
      injectWeakTopicsToRoadmap(req.user._id, weakTopics).catch(console.error);
    }

    res.status(201).json({ success: true, data: newResult });
  } catch (error) {
    console.error('Error saving interview result:', error);
    res.status(500).json({ message: 'Server error saving result.' });
  }
};

exports.getHistory = async (req, res) => {
  try {
    const results = await InterviewResult.find({ user: req.user._id }).sort({ date: -1 });
    res.status(200).json({ success: true, data: results });
  } catch (error) {
    console.error('Error fetching interview results:', error);
    res.status(500).json({ message: 'Server error fetching results.' });
  }
};

exports.evaluateAndFollowup = async (req, res) => {
  // Not used in new UI, placeholder to prevent crash
  res.status(200).json({ success: true });
};

exports.getCompanyStats = async (req, res) => {
  try {
    const companies = await Company.find().sort({ name: 1 });
    const stats = [];
    
    for (const company of companies) {
      const verifiedCount = await CompanyQuestion.countDocuments({ 
        companyId: company._id, 
        isCompanyAttributed: true, 
        isVerified: true 
      });
      stats.push({ name: company.name, id: company._id, verifiedCount });
    }
    
    res.status(200).json({ success: true, data: stats });
  } catch (error) {
    console.error('Error fetching company stats:', error);
    res.status(500).json({ message: 'Server error fetching company stats.' });
  }
};

async function injectWeakTopicsToRoadmap(userId, weakTopics) {
  try {
    if (!ai) return;
    const roadmap = await Roadmap.findOne({ user: userId });
    if (!roadmap) return;

    for (const topic of weakTopics) {
      // Check if topic is already in improvement nodes
      const exists = roadmap.improvementNodes.some(n => n.title.toLowerCase().includes(topic.toLowerCase()));
      if (exists) continue;

      const prompt = `Generate a detailed learning path node for a software engineer trying to master the topic: "${topic}".
      Return a strictly formatted JSON object matching this schema:
      {
        "id": "slugified-id",
        "title": "The name of the topic",
        "description": "A 2-sentence description",
        "timeEstimate": "e.g., 5 Hours",
        "difficulty": "Intermediate",
        "prerequisites": ["Basic Programming"],
        "objectives": ["Understand X", "Implement Y"],
        "youtubePlaylists": [
          { "title": "Crash Course", "url": "https://youtube.com/results?search_query=${encodeURIComponent(topic)}+tutorial", "level": "Beginner" }
        ],
        "practiceQuestions": [
          { "title": "Practice Problems", "url": "https://leetcode.com/problemset/all/?search=${encodeURIComponent(topic)}", "platform": "LeetCode" }
        ],
        "resources": [
          { "title": "Documentation", "url": "https://google.com/search?q=${encodeURIComponent(topic)}+documentation", "type": "docs" }
        ]
      }
      Only return valid JSON, no markdown blocks.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: prompt,
        config: {
            temperature: 0.2,
            responseMimeType: "application/json"
        }
      });

      const nodeData = JSON.parse(response.text);
      roadmap.improvementNodes.push(nodeData);
    }

    await roadmap.save();
    console.log(`Injected ${weakTopics.length} weak topics into roadmap for user ${userId}`);
  } catch (error) {
    console.error('Error injecting weak topics to roadmap:', error);
  }
}

exports.getCompanyStats = async (req, res) => {
  try {
    const stats = await CompanyQuestion.aggregate([
      { $match: { isCompanyAttributed: true, isVerified: true } },
      {
        $group: {
          _id: '$companyId',
          count: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'companies',
          localField: '_id',
          foreignField: '_id',
          as: 'company'
        }
      },
      { $unwind: '$company' },
      {
        $project: {
          _id: 0,
          name: '$company.name',
          count: 1
        }
      }
    ]);
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

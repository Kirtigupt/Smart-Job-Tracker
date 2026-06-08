const { OpenAI } = require('openai');
const QuestionSet = require('../models/QuestionSet');
const InterviewResult = require('../models/InterviewResult');
const Resume = require('../models/Resume');

exports.generateQuestions = async (req, res) => {
  const { role, experience, techStack, numQuestions = 10, targetCompany, resumeId } = req.body;

  if (!role || !experience) {
    return res.status(400).json({ error: 'Role and experience are required.' });
  }

  try {
    let resumeContext = '';
    if (resumeId) {
      const resume = await Resume.findById(resumeId);
      if (resume && resume.parsedText) {
        resumeContext = `\nCANDIDATE RESUME CONTEXT (Use this to ask highly personalized questions about their specific projects and experience):\n${resume.parsedText.substring(0, 3000)}\n`;
      }
    }

    const companyContext = targetCompany ? `Specifically target interview patterns and questions frequently asked at ${targetCompany}.` : 'Provide real-world, commonly asked interview questions inspired by top tech companies (like Google, Amazon, Microsoft, TCS, etc.).';

    const prompt = `Generate exactly ${numQuestions} interview questions per category for a ${experience} level ${role}. 
    Tech stack: ${techStack || 'general'}.
    ${companyContext}
    ${resumeContext}
    Return a JSON object with the following structure:
    {
      "technical": [{ "question": "...", "difficulty": "...", "hint": "...", "company": "${targetCompany || 'Google'}" }],
      "hr": [{ "question": "...", "difficulty": "...", "hint": "...", "company": "${targetCompany || 'Amazon'}" }],
      "behavioral": [{ "question": "...", "difficulty": "...", "hint": "...", "company": "${targetCompany || 'Microsoft'}" }],
      "systemDesign": [{ "question": "...", "difficulty": "...", "hint": "...", "company": "${targetCompany || 'Meta'}" }]
    }`;

    if (!process.env.OPENAI_API_KEY) {
      console.log('OpenAI API key missing. Falling back to mock data.');
      throw { status: 429, error: { code: 'missing_key' } };
    }

    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const completion = await openai.chat.completions.create({
      messages: [
        { role: "system", content: "You are an expert technical interviewer that returns strictly structured JSON." },
        { role: "user", content: prompt }
      ],
      model: "gpt-3.5-turbo",
      response_format: { type: "json_object" },
    });

    const generatedData = JSON.parse(completion.choices[0].message.content);

    // Save to database
    const newQuestionSet = new QuestionSet({
      role,
      experience,
      techStack,
      ...generatedData
    });
    
    await newQuestionSet.save();

    res.json(generatedData);
  } catch (error) {
    console.error('Error generating questions:', error);
    
    if (error.status === 429 || (error.error && error.error.code === 'insufficient_quota')) {
      // Fallback to mock data
      console.log('OpenAI quota exceeded. Returning mock data.');
      
      // Helper to generate N mock items randomly
      const generateMockItems = (baseArray, count) => {
        const shuffled = [...baseArray].sort(() => 0.5 - Math.random());
        const result = [];
        for (let i = 0; i < count; i++) {
          const item = shuffled[i % shuffled.length];
          // If we loop through the whole array, just add a variation tag
          result.push({ ...item, question: i >= shuffled.length ? `${item.question} (Variation ${Math.floor(i / shuffled.length) + 1})` : item.question });
        }
        return result;
      };

      // Domain specific logic
      const roleStr = (role || "").toLowerCase();
      let baseTech = [];
      let baseSystem = [];

      if (roleStr.includes('data') || roleStr.includes('machine') || roleStr.includes('ai')) {
        baseTech = [
          { question: "How does Random Forest work, and how does it prevent overfitting?", difficulty: "Intermediate", hint: "Discuss ensemble learning and bagging.", company: "Google" },
          { question: "Explain the difference between L1 and L2 regularization.", difficulty: "Beginner", hint: "Lasso vs Ridge, feature selection vs weight penalty.", company: "Amazon" },
          { question: "Write a SQL query to find the second highest salary from an Employee table.", difficulty: "Intermediate", hint: "Use ORDER BY and LIMIT/OFFSET, or subqueries.", company: "Microsoft" },
          { question: "How would you handle a dataset with severely imbalanced classes?", difficulty: "Advanced", hint: "SMOTE, undersampling, or adjusting class weights.", company: "Meta" },
          { question: "Explain the architecture of a CNN and how pooling layers work.", difficulty: "Advanced", hint: "Feature extraction, spatial hierarchies.", company: "Tesla" },
          { question: "How do you detect and handle outliers in a dataset using Pandas?", difficulty: "Intermediate", hint: "Z-score or IQR methods.", company: "TCS" }
        ];
        baseSystem = [
          { question: "Design a recommendation system for an e-commerce platform.", difficulty: "Advanced", hint: "Collaborative filtering vs content-based.", company: "Amazon" },
          { question: "How would you deploy and serve a machine learning model at scale?", difficulty: "Advanced", hint: "Kubernetes, REST APIs, model registries.", company: "Uber" },
          { question: "Design a fraud detection system for credit card transactions.", difficulty: "Advanced", hint: "Real-time streaming, latency constraints, feature engineering.", company: "Stripe" }
        ];
      } else if (roleStr.includes('mern') || roleStr.includes('react') || roleStr.includes('node') || roleStr.includes('stack')) {
        baseTech = [
          { question: "How does the virtual DOM work in React?", difficulty: "Beginner", hint: "Reconciliation and diffing algorithm.", company: "Meta" },
          { question: "Explain the concept of closures in JavaScript and provide a use case.", difficulty: "Intermediate", hint: "Data privacy, functional programming.", company: "Google" },
          { question: "How does Node.js handle asynchronous operations despite being single-threaded?", difficulty: "Intermediate", hint: "Event loop, libuv, worker threads.", company: "Netflix" },
          { question: "Explain how you would implement JWT authentication in a MERN app.", difficulty: "Intermediate", hint: "Access tokens vs refresh tokens, HTTP-only cookies.", company: "Amazon" },
          { question: "What are React Hooks? Explain the difference between useEffect and useLayoutEffect.", difficulty: "Advanced", hint: "Execution timing, blocking paints.", company: "Microsoft" },
          { question: "Write a MongoDB aggregation pipeline to group users by city and count them.", difficulty: "Intermediate", hint: "Use $group and $count.", company: "TCS" }
        ];
        baseSystem = [
          { question: "Design a real-time collaborative document editor like Google Docs.", difficulty: "Advanced", hint: "WebSockets, Operational Transformation (OT), CRDTs.", company: "Google" },
          { question: "How would you design a highly scalable URL shortener?", difficulty: "Intermediate", hint: "Hashing algorithms, database choices, caching.", company: "Infosys" },
          { question: "Design the architecture for a video streaming platform.", difficulty: "Advanced", hint: "CDN, video transcoding, adaptive bitrate streaming.", company: "Netflix" }
        ];
      } else {
        baseTech = [
          { question: `What is the core architecture of ${techStack || role}?`, difficulty: "Intermediate", hint: "Discuss how components communicate.", company: "Accenture" },
          { question: "Can you explain a difficult technical problem you solved recently?", difficulty: "Advanced", hint: "Use a specific real-world scenario.", company: "Google" },
          { question: "How do you handle error states and edge cases in your code?", difficulty: "Beginner", hint: "Mention try-catch and input validation.", company: "TCS" },
          { question: "What are the key performance bottlenecks you typically look for?", difficulty: "Advanced", hint: "Think about I/O, memory leaks, and CPU bound tasks.", company: "Amazon" },
          { question: "Explain the concept of asynchronous programming.", difficulty: "Beginner", hint: "Discuss event loops or promises.", company: "Microsoft" },
          { question: "How do you ensure your code is secure against common vulnerabilities?", difficulty: "Intermediate", hint: "Mention OWASP top 10 like SQLi or XSS.", company: "Infosys" }
        ];
        baseSystem = [
          { question: "How would you design a scalable web app?", difficulty: "Advanced", hint: "Consider load balancers and microservices.", company: "Amazon" },
          { question: "Design a URL shortener like bit.ly.", difficulty: "Intermediate", hint: "Discuss database schema and hashing.", company: "Wipro" },
          { question: "Design a real-time chat application.", difficulty: "Advanced", hint: "Discuss WebSockets and database sharding.", company: "Meta" }
        ];
      }
      
      const baseHr = [
        { question: "Why do you want to work here?", difficulty: "Beginner", hint: "Be honest and research the company.", company: "Google" },
        { question: "Where do you see yourself in 5 years?", difficulty: "Beginner", hint: "Focus on growth and alignment with the role.", company: "Amazon" },
        { question: "What are your salary expectations?", difficulty: "Intermediate", hint: "Provide a realistic range based on market research.", company: "Microsoft" },
        { question: "Why did you leave your last job?", difficulty: "Intermediate", hint: "Keep it positive and focused on seeking new opportunities.", company: "TCS" },
        { question: "What is your greatest weakness?", difficulty: "Beginner", hint: "Mention a real weakness and how you are working to improve it.", company: "Infosys" }
      ];
      
      const baseBehavioral = [
        { question: "Tell me about a time you faced a conflict with a team member.", difficulty: "Intermediate", hint: "Use the STAR method.", company: "Amazon" },
        { question: "Describe a situation where you had to meet a tight deadline.", difficulty: "Beginner", hint: "Focus on prioritization and time management.", company: "Microsoft" },
        { question: "How do you handle receiving critical feedback?", difficulty: "Advanced", hint: "Show humility and a willingness to learn.", company: "Google" },
        { question: "Tell me about a time you took the initiative on a project.", difficulty: "Intermediate", hint: "Highlight leadership and proactivity.", company: "Meta" },
        { question: "Give an example of a time you had to explain a complex technical issue to a non-technical person.", difficulty: "Advanced", hint: "Focus on analogies and clear communication.", company: "Apple" }
      ];

      const mockData = {
        technical: generateMockItems(baseTech, numQuestions),
        hr: generateMockItems(baseHr, numQuestions),
        behavioral: generateMockItems(baseBehavioral, numQuestions),
        systemDesign: generateMockItems(baseSystem, numQuestions)
      };
      
      const newQuestionSet = new QuestionSet({
        role,
        experience,
        techStack,
        ...mockData
      });
      await newQuestionSet.save();
      
      return res.json(mockData);
    }
    
    res.status(500).json({ error: 'Failed to generate questions: ' + (error.message || 'Unknown error') });
  }
};

exports.evaluateAnswers = async (req, res) => {
  const { answers } = req.body;

  if (!answers || !Array.isArray(answers)) {
    return res.status(400).json({ error: 'Invalid answers array.' });
  }

  try {
    const prompt = `Evaluate the following interview answers. 
    ${JSON.stringify(answers)}
    
    Return a strictly formatted JSON object with the following structure:
    {
      "overallScore": 85,
      "technicalScore": 80,
      "communicationScore": 90,
      "confidenceScore": 85,
      "strengths": ["Clear communication", "Good understanding of fundamentals"],
      "weaknesses": ["Lacked depth in system design", "Missed edge cases"],
      "missingConcepts": ["Load balancing details", "Database sharding"],
      "idealAnswer": "A comprehensive example of how they should have answered...",
      "summary": "You did a solid job overall, but..."
    }`;

    if (!process.env.OPENAI_API_KEY) {
      console.log('OpenAI API key missing. Falling back to mock session data.');
      throw { status: 429, error: { code: 'missing_key' } };
    }

    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const completion = await openai.chat.completions.create({
      messages: [
        { role: "system", content: "You are an expert technical interviewer evaluating candidates. Return strictly structured JSON." },
        { role: "user", content: prompt }
      ],
      model: "gpt-3.5-turbo",
      response_format: { type: "json_object" },
    });

    const evaluationData = JSON.parse(completion.choices[0].message.content);
    res.json(evaluationData);
  } catch (error) {
    console.error('Error evaluating answers:', error);
    
    if (error.status === 429 || (error.error && error.error.code === 'insufficient_quota')) {
      console.log('OpenAI quota exceeded. Running Smart Fallback Algorithm.');
      
      const mockEvaluation = {
        overallScore: 0,
        technicalScore: 0,
        communicationScore: 0,
        confidenceScore: 0,
        hiringRecommendation: "Needs Improvement",
        strengths: [],
        weaknesses: [],
        missingConcepts: [],
        questionAnalysis: [],
        idealAnswer: "In a real interview, an ideal response incorporates the STAR method (Situation, Task, Action, Result) for behavioral questions, and clearly outlines assumptions, data models, and architectural components for system design.",
        summary: ""
      };

      let totalScore = 0;
      const weakPhrases = ['i dont know', 'not sure', 'um', 'uh', 'forgot', 'no answer provided'];
      const strongPhrases = ['because', 'however', 'for example', 'specifically', 'scalable', 'performance', 'trade-off', 'therefore', 'moreover'];

      answers.forEach((ans) => {
        const text = (ans.answer || "").toLowerCase();
        const wordCount = text.split(/\s+/).filter(w => w.length > 0).length;
        
        let score = 50; // Base score
        if (wordCount > 40) score += 25;
        else if (wordCount > 20) score += 15;
        else if (wordCount < 5) score -= 30;

        weakPhrases.forEach(wp => {
          if (text.includes(wp)) { score -= 15; }
        });
        strongPhrases.forEach(sp => {
          if (text.includes(sp)) { score += 10; }
        });

        score = Math.max(10, Math.min(100, score));
        totalScore += score;

        mockEvaluation.questionAnalysis.push({
          question: ans.question,
          providedAnswer: ans.answer,
          score: score,
          feedback: score >= 80 ? "Excellent response. Good length and analytical language." : 
                    score >= 50 ? "Average response. Could use more depth, specific examples, and technical terms." : 
                    "Weak response. Needs significantly more detail and confidence."
        });
      });

      const averageScore = answers.length > 0 ? Math.floor(totalScore / answers.length) : 0;
      mockEvaluation.overallScore = averageScore;
      mockEvaluation.technicalScore = Math.max(10, Math.min(100, averageScore + Math.floor(Math.random() * 10 - 5)));
      mockEvaluation.communicationScore = Math.max(10, Math.min(100, averageScore + Math.floor(Math.random() * 10)));
      mockEvaluation.confidenceScore = Math.max(10, Math.min(100, averageScore + Math.floor(Math.random() * 20 - 10)));

      if (averageScore >= 80) {
        mockEvaluation.hiringRecommendation = "Strong Hire";
        mockEvaluation.summary = "Exceptional performance! You demonstrated deep technical knowledge and communicated your ideas perfectly.";
        mockEvaluation.strengths = ["Clear and concise communication style.", "Strong understanding of core fundamentals.", "Excellent problem-solving approach."];
        mockEvaluation.weaknesses = ["Could go slightly deeper into absolute edge cases."];
      } else if (averageScore >= 60) {
        mockEvaluation.hiringRecommendation = "Hire";
        mockEvaluation.summary = "Solid performance. You have a good grasp of the concepts, but there is room for improvement in your depth of explanation.";
        mockEvaluation.strengths = ["Good foundational knowledge.", "Able to articulate basic concepts well."];
        mockEvaluation.weaknesses = ["Some answers lacked real-world examples.", "Hesitated on complex trade-offs."];
        mockEvaluation.missingConcepts = ["Advanced asynchronous patterns", "Specific database indexing strategies"];
      } else {
        mockEvaluation.hiringRecommendation = "Needs Improvement";
        mockEvaluation.summary = "Your responses were brief or lacked confidence. Focus on expanding your answers with specific examples and technical depth.";
        mockEvaluation.strengths = ["Willingness to attempt questions."];
        mockEvaluation.weaknesses = ["Answers were too short.", "Used uncertain language or filler words.", "Lacked technical depth."];
        mockEvaluation.missingConcepts = ["Core system design principles", "Basic problem-solving frameworks (STAR method)"];
      }
      
      return res.json(mockEvaluation);
    }
    
    res.status(500).json({ error: 'Failed to evaluate answers: ' + (error.message || 'Unknown error') });
  }
};

exports.saveResult = async (req, res) => {
  try {
    const { role, overallScore, technicalScore, communicationScore, confidenceScore, strengths, weaknesses, feedback } = req.body;
    
    const result = new InterviewResult({
      user: req.user._id,
      role: role || 'General',
      overallScore,
      technicalScore,
      communicationScore,
      confidenceScore,
      strengths: strengths || [],
      weaknesses: weaknesses || [],
      feedback: feedback || ''
    });

    await result.save();
    res.status(201).json({ message: 'Interview performance saved successfully.', result });
  } catch (error) {
    console.error('Error saving interview result:', error);
    res.status(500).json({ error: 'Failed to save interview result.' });
  }
};

exports.getHistory = async (req, res) => {
  try {
    const history = await InterviewResult.find({ user: req.user._id }).sort({ date: 1 });
    res.json(history);
  } catch (error) {
    console.error('Error fetching interview history:', error);
    res.status(500).json({ error: 'Failed to fetch interview history.' });
  }
};

const { OpenAI } = require('openai');
const QuestionSet = require('../models/QuestionSet');
const InterviewResult = require('../models/InterviewResult');

exports.generateQuestions = async (req, res) => {
  const { role, experience, techStack, numQuestions = 10 } = req.body;

  if (!role || !experience) {
    return res.status(400).json({ error: 'Role and experience are required.' });
  }

  try {

    const prompt = `Generate exactly ${numQuestions} interview questions per category for a ${experience} level ${role}. 
    Tech stack: ${techStack || 'general'}.
    Return a JSON object with the following structure:
    {
      "technical": [{ "question": "...", "difficulty": "...", "hint": "..." }],
      "hr": [{ "question": "...", "difficulty": "...", "hint": "..." }],
      "behavioral": [{ "question": "...", "difficulty": "...", "hint": "..." }],
      "systemDesign": [{ "question": "...", "difficulty": "...", "hint": "..." }]
    }`;

    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({ error: 'OpenAI API key not configured.' });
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

      const baseTech = [
        { question: `What is the core architecture of ${techStack || role}?`, difficulty: "Intermediate", hint: "Discuss how components communicate." },
        { question: "Can you explain a difficult technical problem you solved recently?", difficulty: "Advanced", hint: "Use a specific real-world scenario." },
        { question: "How do you handle error states and edge cases in your code?", difficulty: "Beginner", hint: "Mention try-catch and input validation." },
        { question: "What are the key performance bottlenecks you typically look for?", difficulty: "Advanced", hint: "Think about I/O, memory leaks, and CPU bound tasks." },
        { question: "Explain the concept of asynchronous programming.", difficulty: "Beginner", hint: "Discuss event loops or promises." },
        { question: "How do you ensure your code is secure against common vulnerabilities?", difficulty: "Intermediate", hint: "Mention OWASP top 10 like SQLi or XSS." },
        { question: "What testing methodologies do you follow?", difficulty: "Intermediate", hint: "TDD, unit testing, integration testing." },
        { question: "How does garbage collection work in your primary language?", difficulty: "Advanced", hint: "Discuss reference counting or mark-and-sweep." },
        { question: "What is the difference between passing by value vs passing by reference?", difficulty: "Beginner", hint: "Think about memory allocation and mutation." },
        { question: "Explain a time when you had to refactor a large legacy codebase.", difficulty: "Advanced", hint: "Focus on testing and incremental changes." }
      ];
      
      const baseHr = [
        { question: "Why do you want to work here?", difficulty: "Beginner", hint: "Be honest and research the company." },
        { question: "Where do you see yourself in 5 years?", difficulty: "Beginner", hint: "Focus on growth and alignment with the role." },
        { question: "What are your salary expectations?", difficulty: "Intermediate", hint: "Provide a realistic range based on market research." },
        { question: "Why did you leave your last job?", difficulty: "Intermediate", hint: "Keep it positive and focused on seeking new opportunities." },
        { question: "What is your greatest weakness?", difficulty: "Beginner", hint: "Mention a real weakness and how you are working to improve it." },
        { question: "How do you handle working with difficult colleagues?", difficulty: "Advanced", hint: "Focus on communication and empathy." },
        { question: "What motivates you to perform your best?", difficulty: "Beginner", hint: "Connect it to the role and company mission." },
        { question: "Describe a time you failed and what you learned.", difficulty: "Intermediate", hint: "Focus on the learning outcome, not just the failure." }
      ];
      
      const baseBehavioral = [
        { question: "Tell me about a time you faced a conflict with a team member.", difficulty: "Intermediate", hint: "Use the STAR method." },
        { question: "Describe a situation where you had to meet a tight deadline.", difficulty: "Beginner", hint: "Focus on prioritization and time management." },
        { question: "How do you handle receiving critical feedback?", difficulty: "Advanced", hint: "Show humility and a willingness to learn." },
        { question: "Tell me about a time you took the initiative on a project.", difficulty: "Intermediate", hint: "Highlight leadership and proactivity." },
        { question: "Give an example of a time you had to explain a complex technical issue to a non-technical person.", difficulty: "Advanced", hint: "Focus on analogies and clear communication." },
        { question: "Describe a situation where you had to adapt to a significant change at work.", difficulty: "Intermediate", hint: "Show resilience and flexibility." },
        { question: "Tell me about a time you disagreed with your manager's decision.", difficulty: "Advanced", hint: "Focus on respectful dialogue and data-driven arguments." }
      ];
      
      const baseSystem = [
        { question: "How would you design a scalable web app?", difficulty: "Advanced", hint: "Consider load balancers and microservices." },
        { question: "Design a URL shortener like bit.ly.", difficulty: "Intermediate", hint: "Discuss database schema and hashing." },
        { question: "How would you optimize a slow-loading webpage?", difficulty: "Beginner", hint: "Talk about caching, CDN, and asset minification." },
        { question: "Design a real-time chat application.", difficulty: "Advanced", hint: "Discuss WebSockets and database sharding." },
        { question: "How do you handle distributed transactions across microservices?", difficulty: "Advanced", hint: "Mention Saga pattern or 2PC." },
        { question: "Design a rate limiter for a public API.", difficulty: "Intermediate", hint: "Discuss token bucket or sliding window algorithms." },
        { question: "How would you design a system to track millions of analytics events?", difficulty: "Advanced", hint: "Think about Kafka, batch processing, and columnar databases." },
        { question: "Explain the tradeoffs between SQL and NoSQL databases.", difficulty: "Beginner", hint: "ACID vs BASE, schema flexibility." }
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
      return res.status(500).json({ error: 'OpenAI API key not configured.' });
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

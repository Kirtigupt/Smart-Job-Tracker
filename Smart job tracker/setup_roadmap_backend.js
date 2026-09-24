const fs = require('fs');

// 1. Create Roadmap Schema
const roadmapSchemaStr = `const mongoose = require('mongoose');

const nodeSchema = new mongoose.Schema({
  id: String,
  title: String,
  description: String,
  timeEstimate: String,
  objectives: [String],
  resources: [{
    title: String,
    url: String,
    type: { type: String, enum: ['youtube', 'course', 'article', 'docs', 'platform'] }
  }],
  projects: [String]
});

const roadmapSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  targetRole: String,
  targetCompany: String,
  domain: String,
  
  // Structured tree levels
  beginnerNodes: [nodeSchema],
  intermediateNodes: [nodeSchema],
  advancedNodes: [nodeSchema],
  
  completedNodes: [String], // Array of node IDs
  
  lastUpdated: { type: Date, default: Date.now },
  atsScoreAtGeneration: Number
});

module.exports = mongoose.model('Roadmap', roadmapSchema);
`;

fs.writeFileSync('backend/models/Roadmap.js', roadmapSchemaStr, 'utf8');


// 2. Create Roadmap Controller
const roadmapControllerStr = `const Roadmap = require('../models/Roadmap');
const Resume = require('../models/Resume');
const InterviewResult = require('../models/InterviewResult');
const { OpenAI } = require('openai');

exports.getRoadmap = async (req, res) => {
  try {
    const roadmap = await Roadmap.findOne({ user: req.user._id }).sort('-lastUpdated');
    if (!roadmap) return res.status(404).json({ message: 'No roadmap found.' });
    res.json(roadmap);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.markComplete = async (req, res) => {
  try {
    const { nodeId, isComplete } = req.body;
    const roadmap = await Roadmap.findOne({ user: req.user._id }).sort('-lastUpdated');
    if (!roadmap) return res.status(404).json({ message: 'No roadmap found.' });

    if (isComplete) {
      if (!roadmap.completedNodes.includes(nodeId)) roadmap.completedNodes.push(nodeId);
    } else {
      roadmap.completedNodes = roadmap.completedNodes.filter(id => id !== nodeId);
    }

    await roadmap.save();
    res.json(roadmap);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.generateRoadmap = async (req, res) => {
  try {
    const { targetRole, targetCompany } = req.body;
    
    // Fetch latest Resume to find ATS gaps
    const latestResume = await Resume.findOne({ user: req.user._id }).sort('-createdAt');
    // Fetch latest Interview Result
    const latestInterview = await InterviewResult.findOne({ user: req.user._id }).sort('-createdAt');

    let atsContext = '';
    if (latestResume) {
       atsContext = \`
Resume Gaps:
- Missing Keywords: \${(latestResume.missingKeywords || []).join(', ')}
- Weaknesses: \${(latestResume.areasForImprovement || []).join(', ')}
- Recommended Skills: \${(latestResume.recommendedSkills || []).join(', ')}\`;
    }

    let interviewContext = '';
    if (latestInterview) {
       interviewContext = \`
Interview Weaknesses: \${(latestInterview.weaknesses || []).join(', ')}
Missing Concepts: \${(latestInterview.missingConcepts || []).join(', ')}\`;
    }

    const apiKey = process.env.OPENAI_API_KEY;
    let generatedData;

    if (apiKey && apiKey !== 'your_openai_api_key_here' && apiKey.startsWith('sk-')) {
      const openai = new OpenAI({ apiKey });
      const prompt = \`You are an elite career coach and tech lead at \${targetCompany || 'a top tech company'}.
Generate a highly personalized learning roadmap for a \${targetRole || 'Software Engineer'}.
Focus heavily on bridging these specific gaps found in their ATS resume analysis and interview performance:
\${atsContext}
\${interviewContext}

Structure the roadmap strictly into exactly three levels: "beginnerNodes", "intermediateNodes", and "advancedNodes".
For each level, generate 3-4 nodes (topics). 
Each node must have:
- "id": a unique short string (e.g. "beg-1")
- "title": Topic title
- "description": Why they need to learn this (specifically tie it to their ATS/Interview gaps if applicable).
- "timeEstimate": e.g. "1 Week"
- "objectives": Array of 3-4 strings.
- "resources": Array of objects { "title": "string", "url": "string (put a generic valid youtube search link or official docs link)", "type": "youtube" | "docs" | "course" | "platform" }
- "projects": Array of 1-2 string ideas for mini-projects.

Respond STRICTLY with valid JSON containing keys: "beginnerNodes", "intermediateNodes", "advancedNodes". No markdown or extra text.\`;

      const response = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
      });

      const content = response.choices[0].message.content.trim();
      const jsonStr = content.replace(/^\`\`\`json?\\s*/i, '').replace(/\\s*\`\`\`$/i, '').trim();
      generatedData = JSON.parse(jsonStr);
    } else {
      // Mock Fallback
      generatedData = {
        beginnerNodes: [
           { id: "b1", title: "Core Fundamentals", description: "Learn the basics to cover your ATS keyword gaps.", timeEstimate: "2 Weeks", objectives: ["Variables", "Control Flow"], resources: [{title: "Crash Course", url: "https://youtube.com", type: "youtube"}], projects: ["Calculator"] }
        ],
        intermediateNodes: [
           { id: "i1", title: "Frameworks & Tools", description: "Build real apps.", timeEstimate: "3 Weeks", objectives: ["Components", "State"], resources: [{title: "Docs", url: "https://react.dev", type: "docs"}], projects: ["To-do App"] }
        ],
        advancedNodes: [
           { id: "a1", title: "System Design", description: "Pass the interview.", timeEstimate: "4 Weeks", objectives: ["Scaling", "Databases"], resources: [{title: "System Design Primer", url: "https://github.com", type: "docs"}], projects: ["Clone Twitter"] }
        ]
      };
    }

    const newRoadmap = await Roadmap.create({
      user: req.user._id,
      targetRole: targetRole || 'Software Engineer',
      targetCompany: targetCompany || 'Tech Industry',
      beginnerNodes: generatedData.beginnerNodes || [],
      intermediateNodes: generatedData.intermediateNodes || [],
      advancedNodes: generatedData.advancedNodes || [],
      completedNodes: [],
      atsScoreAtGeneration: latestResume ? latestResume.score : 0
    });

    res.json(newRoadmap);

  } catch (error) {
    console.error('Roadmap Gen Error:', error);
    res.status(500).json({ error: error.message });
  }
};
`;

fs.writeFileSync('backend/controllers/roadmapController.js', roadmapControllerStr, 'utf8');


// 3. Create Roadmap Routes
const roadmapRoutesStr = `const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { getRoadmap, generateRoadmap, markComplete } = require('../controllers/roadmapController');

router.get('/', auth, getRoadmap);
router.post('/generate', auth, generateRoadmap);
router.put('/complete', auth, markComplete);

module.exports = router;
`;

fs.writeFileSync('backend/routes/roadmapRoutes.js', roadmapRoutesStr, 'utf8');


// 4. Mount in server.js
let serverJs = fs.readFileSync('backend/server.js', 'utf8');
if (!serverJs.includes('/api/roadmap')) {
  serverJs = serverJs.replace(
    "const adminRoutes = require('./routes/adminRoutes');", 
    "const adminRoutes = require('./routes/adminRoutes');\nconst roadmapRoutes = require('./routes/roadmapRoutes');"
  );
  serverJs = serverJs.replace(
    "app.use('/api/admin', adminRoutes);", 
    "app.use('/api/admin', adminRoutes);\napp.use('/api/roadmap', roadmapRoutes);"
  );
  fs.writeFileSync('backend/server.js', serverJs, 'utf8');
}

console.log('Successfully setup backend for Intelligent Career Roadmap');

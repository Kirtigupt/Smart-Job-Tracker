const Roadmap = require('../models/Roadmap');
const Resume = require('../models/Resume');
const InterviewResult = require('../models/InterviewResult');
const LearningResource = require('../models/LearningResource');
const { OpenAI } = require('openai');
const { getBlueprintForRole } = require('../utils/roadmapBlueprints');
const { getDSABlueprint } = require('../utils/dsaBlueprint');
const { enrichSkillMetadata } = require('../utils/skillMetadata');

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

exports.getDSARoadmap = async (req, res) => {
  try {
    const blueprint = getDSABlueprint();
    res.json(blueprint);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.markDSAComplete = async (req, res) => {
  try {
    const { nodeId, isComplete } = req.body;
    let roadmap = await Roadmap.findOne({ user: req.user._id }).sort('-lastUpdated');
    
    // If user has no roadmap yet, create a shell roadmap to track DSA
    if (!roadmap) {
      roadmap = new Roadmap({ user: req.user._id, dsaCompletedNodes: [] });
    }

    if (!roadmap.dsaCompletedNodes) {
      roadmap.dsaCompletedNodes = [];
    }

    if (isComplete) {
      if (!roadmap.dsaCompletedNodes.includes(nodeId)) roadmap.dsaCompletedNodes.push(nodeId);
    } else {
      roadmap.dsaCompletedNodes = roadmap.dsaCompletedNodes.filter(id => id !== nodeId);
    }

    await roadmap.save();
    res.json({ dsaCompletedNodes: roadmap.dsaCompletedNodes });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.markDSAProblemComplete = async (req, res) => {
  try {
    const { problemId, isComplete } = req.body;
    let roadmap = await Roadmap.findOne({ user: req.user._id }).sort('-lastUpdated');
    
    if (!roadmap) {
      roadmap = new Roadmap({ user: req.user._id, dsaCompletedProblems: [], dsaStreak: 0 });
    }

    if (!roadmap.dsaCompletedProblems) {
      roadmap.dsaCompletedProblems = [];
    }

    if (isComplete) {
      if (!roadmap.dsaCompletedProblems.includes(problemId)) {
        roadmap.dsaCompletedProblems.push(problemId);
        
        // Streak Logic
        const now = new Date();
        const todayStr = now.toDateString();
        const lastActiveStr = roadmap.dsaLastActive ? new Date(roadmap.dsaLastActive).toDateString() : null;
        
        if (lastActiveStr !== todayStr) {
          // Check if last active was exactly yesterday
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          if (lastActiveStr === yesterday.toDateString()) {
            roadmap.dsaStreak += 1;
          } else {
            roadmap.dsaStreak = 1; // Reset streak
          }
          roadmap.dsaLastActive = now;
        }
      }
    } else {
      roadmap.dsaCompletedProblems = roadmap.dsaCompletedProblems.filter(id => id !== problemId);
    }

    await roadmap.save();
    res.json({ 
      dsaCompletedProblems: roadmap.dsaCompletedProblems,
      dsaStreak: roadmap.dsaStreak 
    });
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
       atsContext = `
Resume Gaps:
- Missing Keywords: ${(latestResume.missingKeywords || []).join(', ')}
- Weaknesses: ${(latestResume.areasForImprovement || []).join(', ')}
- Recommended Skills: ${(latestResume.recommendedSkills || []).join(', ')}`;
    }

    let interviewContext = '';
    if (latestInterview) {
       interviewContext = `
Interview Weaknesses: ${(latestInterview.weaknesses || []).join(', ')}
Missing Concepts: ${(latestInterview.missingConcepts || []).join(', ')}`;
    }

    const apiKey = process.env.OPENAI_API_KEY;
    let aiTags = [];

    if (apiKey && apiKey !== 'your_openai_api_key_here' && apiKey.startsWith('sk-')) {
      const openai = new OpenAI({ apiKey });
      const prompt = `You are an elite career coach.
Analyze the following ATS resume gaps and interview weaknesses for a candidate targeting the role of "${targetRole || 'Software Engineer'}" at "${targetCompany || 'Tech Industry'}".

${atsContext}
${interviewContext}

Identify up to 15 critical technical skills, tools, or concepts this candidate must master to become job-ready for this role.
Return STRICTLY a JSON array of strings representing these skill tags (e.g. ["React", "Docker", "System Design", "AWS EC2"]). 
Do not return any markdown or extra text.`;

      try {
        const response = await openai.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.7,
        });

        const content = response.choices[0].message.content.trim();
        const jsonStr = content.replace(/^\s*\`\`\`json?\s*/i, '').replace(/\s*\`\`\`\s*$/i, '').trim();
        
        try {
          aiTags = JSON.parse(jsonStr);
        } catch (e) {
          console.error("Failed to parse AI tags, using regex fallback");
          aiTags = content.match(/"([^"]+)"/g)?.map(s => s.replace(/"/g, '')) || [];
        }
      } catch (aiError) {
        console.warn('OpenAI roadmap generation failed, using mock fallback curriculums:', aiError.message);
        aiTags = [];
      }
    }

    const dsaKeywords = ["time complexity", "space complexity", "big o", "recursion", "bit manipulation", "arrays", "strings", "sliding window", "prefix sum", "two pointers", "linked list", "stack", "queue", "deque", "hashmap", "hashset", "binary search", "merge sort", "quick sort", "binary tree", "bst", "traversals", "lca", "priority queue", "min heap", "max heap", "bfs", "dfs", "topological sort", "mst", "shortest path", "greedy", "backtracking", "tries", "segment trees", "1d dp", "2d dp", "knapsack", "lis", "lcs", "dp on trees", "dynamic programming", "data structures", "algorithms"];
    if (aiTags && aiTags.length > 0) {
      aiTags = aiTags.filter(tag => !dsaKeywords.some(keyword => tag.toLowerCase().includes(keyword)));
    }

    let beginnerNodes = [];
    let intermediateNodes = [];
    let advancedNodes = [];

    // If aiTags is empty (meaning OpenAI failed or no API key), we build a robust fallback based on role
    if (!aiTags || aiTags.length === 0) {
      const blueprint = getBlueprintForRole(targetRole);
      beginnerNodes = blueprint.beginnerNodes;
      intermediateNodes = blueprint.intermediateNodes;
      advancedNodes = blueprint.advancedNodes;
    } else {
      // 1. Map AI Tags to our Verified Curated Database (Case-Insensitive Regex)
      const regexTags = aiTags.map(tag => new RegExp(`^${tag.trim()}$`, 'i'));
      
      let verifiedResources = await LearningResource.find({ 
        skillName: { $in: regexTags },
        isVerified: true 
      });

      // 2. If the AI didn't hit enough verified resources, inject some default ones based on target role
      if (verifiedResources.length < 3) {
         const roleRegex = new RegExp(targetRole ? targetRole.split(' ')[0] : 'React', 'i');
         const fallbackResources = await LearningResource.find({ 
            $or: [ { domain: roleRegex }, { skillName: roleRegex } ] 
         }).limit(5);
         verifiedResources = [...verifiedResources, ...fallbackResources];
      }

      // 3. Transform Database Docs into Roadmap Node format
      verifiedResources.forEach((res, index) => {
        const metadata = enrichSkillMetadata(res.skillName, res.difficulty, res.domain);

        const resourcesArr = [];
        if (res.docsUrl) resourcesArr.push({ title: "Official Documentation", url: res.docsUrl, type: "docs" });
        if (res.youtubeCourse) resourcesArr.push({ title: "Crash Course", url: res.youtubeCourse, type: "youtube" });
        if (res.practicePlatform) resourcesArr.push({ title: "Practice Platform", url: res.practicePlatform, type: "platform" });
        if (res.interviewPrep) resourcesArr.push({ title: "Interview Prep", url: res.interviewPrep, type: "docs" });

        const nodeObj = {
          id: `node-${res._id}-${index}`,
          title: res.skillName,
          description: `Master ${res.skillName} for the ${res.domain} domain.`,
          timeEstimate: res.estimatedTime || "2 Weeks",
          difficulty: res.difficulty,
          prerequisites: metadata.prerequisites,
          objectives: metadata.objectives,
          documentation: metadata.documentation,
          youtubePlaylists: metadata.youtubePlaylists,
          practiceQuestions: metadata.practiceQuestions,
          projectSuggestions: metadata.projectSuggestions,
          resources: resourcesArr,
          projects: res.projects && res.projects.length > 0 ? res.projects : [`Build a ${res.skillName} project`]
        };

        if (res.difficulty === 'Beginner') {
          beginnerNodes.push(nodeObj);
        } else if (res.difficulty === 'Intermediate') {
          intermediateNodes.push(nodeObj);
        } else {
          advancedNodes.push(nodeObj);
        }
      });

      // Handle edge case where a tier is empty
      if (beginnerNodes.length === 0 && intermediateNodes.length > 0) {
         beginnerNodes.push(intermediateNodes.shift());
      }
    }

    const newRoadmap = await Roadmap.create({
      user: req.user._id,
      targetRole: targetRole || 'Software Engineer',
      targetCompany: targetCompany || 'Tech Industry',
      beginnerNodes,
      intermediateNodes,
      advancedNodes,
      completedNodes: [],
      atsScoreAtGeneration: latestResume ? latestResume.score : 0
    });

    res.json(newRoadmap);

  } catch (error) {
    console.error('Roadmap Gen Error:', error);
    res.status(500).json({ error: error.message });
  }
};

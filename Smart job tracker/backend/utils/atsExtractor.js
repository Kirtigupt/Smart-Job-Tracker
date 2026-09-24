const Skill = require('../models/Skill');

// Hardcoded dictionary of standard resume action verbs
const ACTION_VERBS = [
  'accelerated', 'achieved', 'adapted', 'administered', 'analyzed', 'architected', 'assembled', 'assessed', 
  'authored', 'automated', 'boosted', 'built', 'calculated', 'catalyzed', 'centralized', 'championed', 
  'clarified', 'collaborated', 'completed', 'conceived', 'conducted', 'configured', 'constructed', 'controlled', 
  'converted', 'coordinated', 'created', 'cultivated', 'customized', 'decreased', 'defined', 'delivered', 
  'demonstrated', 'deployed', 'designed', 'developed', 'devised', 'directed', 'discovered', 'documented', 
  'driven', 'drove', 'earned', 'edited', 'eliminated', 'engineered', 'enhanced', 'established', 'evaluated', 
  'executed', 'expanded', 'expedited', 'facilitated', 'focused', 'formulated', 'founded', 'generated', 
  'guided', 'headed', 'identified', 'implemented', 'improved', 'increased', 'influenced', 'initiated', 
  'innovated', 'integrated', 'introduced', 'invented', 'launched', 'led', 'managed', 'maximized', 'mentored', 
  'minimized', 'modernized', 'motivated', 'negotiated', 'operated', 'optimized', 'orchestrated', 'organized', 
  'originated', 'overhauled', 'oversaw', 'pioneered', 'planned', 'prepared', 'produced', 'programmed', 
  'promoted', 'proposed', 'provided', 'published', 'rebuilt', 'redesigned', 'reduced', 'reengineered', 
  'resolved', 'restructured', 'revamped', 'saved', 'scaled', 'secured', 'simplified', 'solved', 'spearheaded', 
  'standardized', 'steered', 'strategized', 'streamlined', 'structured', 'succeeded', 'supervised', 'supported', 
  'surpassed', 'synthesized', 'systematized', 'tested', 'trained', 'transformed', 'upgraded', 'validated', 'yielded'
];

/**
 * Deterministically extracts entities from resume text without using AI
 */
exports.deterministicExtract = async (resumeText, jdText = '') => {
  const text = resumeText.toLowerCase();
  
  // 1. Extract Metrics deterministically using Regex
  // Matches: 40%, $50k, 5x, 10 million, 100+
  const metricRegex = /\b\d+(?:\.\d+)?(?:%|x|\+)?\b|\$\d+(?:k|m|b)?|\b\d+\s*(?:million|billion|thousand)\b/gi;
  const rawMetrics = text.match(metricRegex) || [];
  // Filter out pure standalone small numbers like '1', '2', '2023' which might just be years or bullet points
  const metrics = Array.from(new Set(rawMetrics.filter(m => {
    const isYear = /^(19|20)\d{2}$/.test(m);
    const isSmallNumber = /^\d+$/.test(m) && parseInt(m) < 10;
    return !isYear && !isSmallNumber;
  })));

  // 2. Extract Action Verbs deterministically using dictionary
  const actionVerbs = [];
  ACTION_VERBS.forEach(verb => {
    // Regex boundary to match exact word
    const regex = new RegExp(`\\b${verb}\\b`, 'g');
    const matches = text.match(regex);
    if (matches) {
      // Add each instance to count total occurrences accurately in scoring
      matches.forEach(() => actionVerbs.push(verb));
    }
  });

  // 3. Extract Skills deterministically using the Database Knowledge Base
  // Fetch active skills from DB
  let activeSkills = [];
  try {
    const dbSkills = await Skill.find({ isActive: true });
    activeSkills = dbSkills.map(s => s.name.toLowerCase());
  } catch (err) {
    console.error("Failed to fetch skills from DB in atsExtractor:", err);
  }

  // Fallback to basic list if DB is completely empty (failsafe)
  if (activeSkills.length === 0) {
    activeSkills = ['react', 'node.js', 'javascript', 'python', 'java', 'c++', 'aws', 'docker', 'sql', 'html', 'css', 'git'];
  }

  const skills = [];
  activeSkills.forEach(skill => {
    // Escape special characters in skill names (like C++)
    const escapedSkill = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escapedSkill}\\b`, 'g');
    if (regex.test(text)) {
      skills.push(skill);
    }
  });

  // Unique skills only
  const uniqueSkills = Array.from(new Set(skills));

  return {
    skills: uniqueSkills,
    metrics: metrics,
    actionVerbs: actionVerbs,
    // We leave subjective fields blank, they shouldn't influence deterministic scoring
    missingKeywords: [],
    recommendedSkills: [],
    strengths: [],
    areasForImprovement: [],
    optimizationSuggestions: []
  };
};

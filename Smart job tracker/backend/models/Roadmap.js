const mongoose = require('mongoose');

const nodeSchema = new mongoose.Schema({
  id: String,
  title: String,
  description: String,
  timeEstimate: String,
  difficulty: String,
  prerequisites: [String],
  objectives: [String],
  documentation: [{
    name: String,
    url: String
  }],
  youtubePlaylists: [{
    title: String,
    url: String,
    level: String
  }],
  practiceQuestions: [{
    title: String,
    url: String,
    platform: String
  }],
  projectSuggestions: [{
    title: String,
    description: String,
    difficulty: String
  }],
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
  improvementNodes: [nodeSchema],
  
  completedNodes: [String], // Array of node IDs
  dsaCompletedNodes: [String], // Array of DSA node IDs
  dsaCompletedProblems: [String], // Array of granular problem IDs
  dsaStreak: { type: Number, default: 0 },
  dsaLastActive: Date,
  
  lastUpdated: { type: Date, default: Date.now },
  atsScoreAtGeneration: Number
});

module.exports = mongoose.model('Roadmap', roadmapSchema);

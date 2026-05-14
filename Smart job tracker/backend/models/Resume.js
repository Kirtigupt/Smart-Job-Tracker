const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User'
  },
  fileName: {
    type: String,
    required: [true, 'Please provide a file name']
  },
  version: {
    type: Number,
    default: 1
  },
  score: {
    type: Number,
    required: true
  },
  breakdown: {
    skillsMatch: { type: Number, default: 0 },
    keywordOptimization: { type: Number, default: 0 },
    experienceMatch: { type: Number, default: 0 },
    formattingScore: { type: Number, default: 0 }
  },
  sectionAnalysis: [{
    section: String,
    status: String,
    comment: String
  }],
  skillsGap: [{
    skill: String,
    importance: Number
  }],
  matchedSkills: [{
    skill: String,
    importance: Number
  }],
  suggestions: [String],
  parsedText: {
    type: String,
    default: ''
  }
}, { timestamps: true });

module.exports = mongoose.model('Resume', resumeSchema);

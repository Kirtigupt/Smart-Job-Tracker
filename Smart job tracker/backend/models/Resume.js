const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User'
  },
  fileName: {
    type: String,
    required: false // optional for built resumes
  },
  isBuilt: {
    type: Boolean,
    default: false
  },
  personalInfo: {
    fullName: String,
    email: String,
    phone: String,
    linkedin: String,
    github: String,
    portfolio: String,
    summary: String
  },
  education: [{
    degree: String,
    institution: String,
    year: String,
    gpa: String
  }],
  experience: [{
    role: String,
    company: String,
    duration: String,
    description: String
  }],
  projects: [{
    title: String,
    techStack: String,
    link: String,
    description: String
  }],
  skills: [String],
  certifications: [String],
  version: {
    type: Number,
    default: 1
  },
  score: {
    type: Number,
    default: 0 // Made default 0 instead of required for saving drafts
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

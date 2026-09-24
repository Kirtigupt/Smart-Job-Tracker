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
  targetCompany: {
    type: String,
    required: false
  },
  targetRole: {
    type: String,
    required: false
  },
  isBuilt: {
    type: Boolean,
    default: false
  },
  personalInfo: {
    fullName: String,
    title: String,
    email: String,
    phone: String,
    location: String,
    linkedin: String,
    github: String,
    portfolio: String,
    leetcode: String,
    summary: String,
    photo: String // Base64 or URL
  },
  education: [{
    degree: String,
    institution: String,
    branch: String,
    gpa: String,
    startYear: String,
    endYear: String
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
    githubLink: String,
    liveDemoLink: String,
    keyFeatures: String,
    impact: String,
    description: String
  }],
  skills: {
    languages: String,
    frameworks: String,
    libraries: String,
    databases: String,
    cloud: String,
    other: String
  },
  certifications: [String],
  achievements: [{
    title: String,
    description: String
  }],
  leadership: [{
    role: String,
    organization: String,
    duration: String,
    description: String
  }],
  interests: [String],
  settings: {
    fontFamily: { type: String, default: 'Inter, sans-serif' },
    fontSize: { type: String, default: '14px' },
    primaryColor: { type: String, default: '#000000' },
    spacing: { type: String, default: 'normal' }, // tight, normal, loose
    margins: { type: String, default: 'normal' } // tight, normal, loose
  },
  template: {
    type: String,
    default: 'elite'
  },
  status: {
    type: String,
    enum: ['draft', 'final'],
    default: 'draft'
  },
  version: {
    type: Number,
    default: 1
  },
  
  score: { type: Number, default: 0 },
  roleMatchScore: { type: Number, default: 0 },
  healthScore: { type: Number, default: 0 },
  
  breakdown: {
    structure: { type: Number, default: 0 },
    skills: { type: Number, default: 0 },
    keywords: { type: Number, default: 0 },
    experience: { type: Number, default: 0 },
    projects: { type: Number, default: 0 },
    certifications: { type: Number, default: 0 },
    formatting: { type: Number, default: 0 },
    readability: { type: Number, default: 0 }
  },

  missingKeywords: [String],
  recommendedSkills: [String],
  calculationLogs: [String],
  strengths: [String],
  areasForImprovement: [String],
  optimizationSuggestions: [String],
  
  sectionCompleteness: [{
    section: String,
    status: String, // Good, Weak, Missing
    score: Number,
    comment: String
  }],
parsedText: {
    type: String,
    default: ''
  },
  jobRole: String,
  jobDescription: String,
  strengths: [String],
  weaknesses: [String],
  roleMatchScore: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Resume', resumeSchema);

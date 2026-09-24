const mongoose = require('mongoose');

const learningResourceSchema = new mongoose.Schema({
  skillName: { type: String, required: true, unique: true },
  domain: { type: String, required: true },
  difficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
  estimatedTime: { type: String, default: '2 Weeks' },
  prerequisites: [{ type: String }],
  
  // Resources
  docsUrl: { type: String },
  youtubeCourse: { type: String },
  practicePlatform: { type: String },
  interviewPrep: { type: String },
  certifications: [{ type: String }],
  projects: [{ type: String }],
  
  // Admin Data
  isVerified: { type: Boolean, default: true },
  lastValidated: { type: Date, default: Date.now },
  brokenLinks: [{ type: String }] // URLs that failed validation
});

module.exports = mongoose.model('LearningResource', learningResourceSchema);

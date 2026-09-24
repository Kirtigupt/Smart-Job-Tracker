const mongoose = require('mongoose');

const companyQuestionSchema = new mongoose.Schema({
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: false
  },
  isCompanyAttributed: {
    type: Boolean,
    default: false
  },
  attributionConfidence: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  frequencyCount: {
    type: Number,
    default: 0
  },
  role: {
    type: String,
    required: true
  },
  domain: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['technical', 'coding', 'hr', 'behavioral', 'systemDesign', 'dsa', 'project', 'oop', 'dbms', 'os', 'cn'],
    required: true
  },
  question: {
    type: String,
    required: true
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium'
  },
  source: {
    type: String,
    default: 'Manual Entry'
  },
  sourceType: {
    type: String,
    enum: ['Verified Company Question', 'Curated Dataset Question'],
    default: 'Curated Dataset Question'
  },
  tags: [{
    type: String
  }],
  isVerified: {
    type: Boolean,
    default: false
  },
  qualityScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 85
  },
  duplicateCount: {
    type: Number,
    default: 0
  },
  collectionMethod: {
    type: String,
    enum: ['API Scraper', 'Manual Entry', 'Community Submission', 'Open Source Dataset'],
    default: 'Open Source Dataset'
  },
  verificationDate: {
    type: Date,
    default: Date.now
  },
  sourceUrl: {
    type: String
  },
  expectedAnswer: {
    type: String,
    default: ''
  }
}, { timestamps: true });

module.exports = mongoose.model('CompanyQuestion', companyQuestionSchema);

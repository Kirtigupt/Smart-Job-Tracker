const mongoose = require('mongoose');

const internalApplicationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  jobListing: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'JobListing',
    required: true
  },
  recruiterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  resume: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Resume' // Optional link to the resume used
  },
  resumeSnapshot: {
    type: Object // Snapshot of resume data at time of application
  },
  coverLetterText: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['Applied', 'Interviewing', 'Offer', 'Rejected'],
    default: 'Applied'
  },
  matchScore: {
    type: Number,
    default: 0
  },
  notes: {
    type: String,
    default: ''
  }
}, { timestamps: true });

// Ensure a user can only apply once per internal job listing
internalApplicationSchema.index({ user: 1, jobListing: 1 }, { unique: true });

module.exports = mongoose.model('InternalApplication', internalApplicationSchema);

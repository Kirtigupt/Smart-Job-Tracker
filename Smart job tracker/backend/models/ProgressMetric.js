const mongoose = require('mongoose');

const ProgressMetricSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  },
  atsScore: {
    type: Number,
    default: 0
  },
  interviewScore: {
    type: Number,
    default: 0
  },
  roadmapProgress: {
    type: Number,
    default: 0
  },
  jobReadinessScore: {
    type: Number,
    default: 0
  },
  skillsMasteredCount: {
    type: Number,
    default: 0
  }
});

module.exports = mongoose.model('ProgressMetric', ProgressMetricSchema);

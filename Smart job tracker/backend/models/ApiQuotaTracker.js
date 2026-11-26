const mongoose = require('mongoose');

const apiQuotaTrackerSchema = new mongoose.Schema({
  provider: {
    type: String,
    required: true,
    index: true
  },
  yearMonth: {
    type: String, // e.g. "2026-10"
    required: true,
    index: true
  },
  requestCount: {
    type: Number,
    default: 0
  },
  lastRequestAt: {
    type: Date,
    default: null
  }
}, { timestamps: true });

apiQuotaTrackerSchema.index({ provider: 1, yearMonth: 1 }, { unique: true });

module.exports = mongoose.model('ApiQuotaTracker', apiQuotaTrackerSchema);

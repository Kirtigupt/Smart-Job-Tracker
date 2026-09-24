const mongoose = require('mongoose');

const savedJobSchema = new mongoose.Schema({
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
  dateSaved: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// A user can only save a specific job once
savedJobSchema.index({ user: 1, jobListing: 1 }, { unique: true });

module.exports = mongoose.model('SavedJob', savedJobSchema);

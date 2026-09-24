const mongoose = require('mongoose');

const jobListingSchema = new mongoose.Schema({
  externalId: {
    type: String,
    unique: true,
    sparse: true
  },
  title: {
    type: String,
    required: true
  },
  companyName: {
    type: String,
    required: true
  },
  companyLogo: {
    type: String,
    default: ''
  },
  location: {
    type: String,
    default: ''
  },
  workMode: {
    type: String,
    default: ''
  },
  salaryRange: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    required: true
  },
  requirements: {
    type: [String],
    default: []
  },
  sourceUrl: {
    type: String,
    default: ''
  },
  postedDate: {
    type: Date,
    default: Date.now
  },
  sourceApi: {
    type: String,
    default: 'Manual'
  },
  tags: {
    type: [String],
    default: []
  },
  isInternal: {
    type: Boolean,
    default: false
  },
  recruiterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  experienceLevel: {
    type: String,
    enum: ['Internship', 'Entry Level', 'Mid Level', 'Senior', ''],
    default: ''
  },
  jobCategory: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['Active', 'Closed'],
    default: 'Active'
  }
}, { timestamps: true });

// Index for fast search with proper relevance weighting
jobListingSchema.index(
  { title: 'text', tags: 'text', companyName: 'text', description: 'text' },
  { weights: { title: 10, tags: 5, companyName: 3, description: 1 }, name: 'TextIndex' }
);

module.exports = mongoose.model('JobListing', jobListingSchema);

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
    enum: ['Remote', 'Hybrid', 'Onsite', 'REMOTE', 'HYBRID', 'ONSITE', ''],
    default: ''
  },
  jobType: {
    type: String,
    enum: ['Full Time', 'Part Time', 'Contract', 'Freelance', 'Internship', 'FULL_TIME', 'PART_TIME', 'CONTRACT', 'FREELANCE', 'INTERNSHIP', ''],
    default: ''
  },
  salaryRange: {
    type: String,
    default: ''
  },
  salaryMin: {
    type: Number,
    default: null
  },
  salaryMax: {
    type: Number,
    default: null
  },
  currency: {
    type: String,
    default: 'USD'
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
  lastSeenAt: {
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
    enum: ['Active', 'Closed', 'Expired', 'ACTIVE', 'CLOSED', 'EXPIRED'],
    default: 'ACTIVE'
  }
}, { timestamps: true });

// Index for fast search with proper relevance weighting
jobListingSchema.index(
  { title: 'text', tags: 'text', companyName: 'text', description: 'text' },
  { weights: { title: 10, tags: 5, companyName: 3, description: 1 }, name: 'TextIndex' }
);

// Indexes for fast UI filtering and background cron queries
jobListingSchema.index({ status: 1 });
jobListingSchema.index({ sourceApi: 1, lastSeenAt: 1 });
jobListingSchema.index({ workMode: 1 });
jobListingSchema.index({ jobType: 1 });

module.exports = mongoose.model('JobListing', jobListingSchema);

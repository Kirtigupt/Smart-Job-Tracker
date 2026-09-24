const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User'
  },
  company: {
    type: String,
    required: [true, 'Please add a company name']
  },
  role: {
    type: String,
    required: [true, 'Please add a role/title']
  },
  status: {
    type: String,
    enum: ['Saved', 'Interested', 'Applied', 'Interview Scheduled', 'Interview Completed', 'Offer Received', 'Rejected', 'Accepted'],
    default: 'Applied'
  },
  jobListingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'JobListing',
    default: null
  },
  matchScore: {
    type: Number,
    default: null
  },
  dateApplied: {
    type: Date,
    default: Date.now
  },
  interviewDate: {
    type: Date
  },
  followUpDate: {
    type: Date
  },
  location: {
    type: String,
    default: ''
  },
  workMode: {
    type: String,
    enum: ['Remote', 'Onsite', 'Hybrid', ''],
    default: ''
  },
  salary: {
    type: String,
    default: ''
  },
  experience: {
    type: String,
    default: ''
  },
  notes: {
    type: String,
    default: ''
  },
  jobLink: {
    type: String,
    default: ''
  },
  companyWebsite: {
    type: String,
    default: ''
  },
  linkedinLink: {
    type: String,
    default: ''
  },
  isBookmarked: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

module.exports = mongoose.model('Job', jobSchema);

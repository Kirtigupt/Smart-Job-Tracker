const JobListing = require('../models/JobListing');
const InternalApplication = require('../models/InternalApplication');
const Job = require('../models/Job'); // The User's Kanban tracker

// @desc    Create a new job (Recruiter)
// @route   POST /api/recruiter/jobs
// @access  Private (Recruiter)
exports.createJob = async (req, res) => {
  try {
    const jobData = {
      ...req.body,
      isInternal: true,
      recruiterId: req.user.id,
      companyName: req.user.companyName || req.body.companyName,
      sourceApi: 'Internal'
    };

    const newJob = await JobListing.create(jobData);
    res.status(201).json({ success: true, data: newJob });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error creating job' });
  }
};

// @desc    Get recruiter's posted jobs
// @route   GET /api/recruiter/jobs
// @access  Private (Recruiter)
exports.getMyJobs = async (req, res) => {
  try {
    const jobs = await JobListing.find({ recruiterId: req.user.id }).sort('-createdAt');
    res.status(200).json({ success: true, data: jobs });
  } catch (error) {
    res.status(500).json({ message: 'Server Error fetching jobs' });
  }
};

// @desc    Update a posted job
// @route   PUT /api/recruiter/jobs/:id
// @access  Private (Recruiter)
exports.updateJob = async (req, res) => {
  try {
    let job = await JobListing.findById(req.params.id);
    
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.recruiterId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    job = await JobListing.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.status(200).json({ success: true, data: job });
  } catch (error) {
    res.status(500).json({ message: 'Server Error updating job' });
  }
};

// @desc    Delete a posted job
// @route   DELETE /api/recruiter/jobs/:id
// @access  Private (Recruiter)
exports.deleteJob = async (req, res) => {
  try {
    const job = await JobListing.findById(req.params.id);
    
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.recruiterId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    // Using the newer deleteOne() method
    await job.deleteOne();
    
    // Cleanup applications
    await InternalApplication.deleteMany({ jobListing: req.params.id });

    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    console.error('Delete Error:', error);
    res.status(500).json({ message: 'Server Error deleting job' });
  }
};

// @desc    Get applicants for a specific job
// @route   GET /api/recruiter/jobs/:id/applicants
// @access  Private (Recruiter)
exports.getJobApplicants = async (req, res) => {
  try {
    const job = await JobListing.findById(req.params.id);
    if (!job || job.recruiterId.toString() !== req.user.id) {
      return res.status(404).json({ message: 'Job not found or not authorized' });
    }

    const applicants = await InternalApplication.find({ jobListing: req.params.id })
      .populate('user', 'name email')
      .populate('resume', 'title pdfUrl')
      .sort('-createdAt');

    res.status(200).json({ success: true, data: applicants });
  } catch (error) {
    res.status(500).json({ message: 'Server Error fetching applicants' });
  }
};

// @desc    Update applicant status
// @route   PUT /api/recruiter/applications/:id/status
// @access  Private (Recruiter)
exports.updateApplicantStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const application = await InternalApplication.findById(req.params.id);

    if (!application) return res.status(404).json({ message: 'Application not found' });
    if (application.recruiterId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    application.status = status;
    await application.save();

    // Sync to user's personal Kanban tracker (Job.js)
    const userJobTracker = await Job.findOne({ 
      user: application.user, 
      jobListingId: application.jobListing 
    });

    if (userJobTracker) {
      // Map Internal status to Tracker status
      const statusMap = {
        'Applied': 'Applied',
        'Interviewing': 'Interview Scheduled',
        'Offer': 'Offer Received',
        'Rejected': 'Rejected'
      };
      
      userJobTracker.status = statusMap[status] || 'Applied';
      await userJobTracker.save();
    }

    res.status(200).json({ success: true, data: application });
  } catch (error) {
    res.status(500).json({ message: 'Server Error updating applicant status' });
  }
};

// @desc    Apply to an internal job (User)
// @route   POST /api/job-search/:id/apply
// @access  Private (User)
exports.applyToInternalJob = async (req, res) => {
  try {
    const job = await JobListing.findById(req.params.id);
    if (!job || !job.isInternal) {
      return res.status(404).json({ message: 'Job not found or not open for internal application' });
    }

    // Check if already applied
    const existingApp = await InternalApplication.findOne({ user: req.user.id, jobListing: job._id });
    if (existingApp) {
      return res.status(400).json({ message: 'You have already applied to this job' });
    }

    const { resumeId, coverLetterText, matchScore } = req.body;

    const application = await InternalApplication.create({
      user: req.user.id,
      jobListing: job._id,
      recruiterId: job.recruiterId,
      resume: resumeId,
      coverLetterText,
      matchScore
    });

    // Automatically add to user's Job Tracker
    await Job.create({
      user: req.user.id,
      company: job.companyName,
      role: job.title,
      status: 'Applied',
      jobListingId: job._id,
      location: job.location,
      workMode: job.workMode,
      jobLink: `/job-search/${job._id}`,
      dateApplied: new Date()
    });

    res.status(201).json({ success: true, data: application });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error submitting application' });
  }
};

const express = require('express');
const router = express.Router();
const { 
  createJob, 
  getMyJobs, 
  updateJob, 
  deleteJob, 
  getJobApplicants, 
  updateApplicantStatus 
} = require('../controllers/recruiterController');
const { protect, recruiter } = require('../middleware/authMiddleware');

// All routes here require the user to be logged in and have the 'recruiter' role
router.use(protect, recruiter);

router.route('/jobs')
  .post(createJob)
  .get(getMyJobs);

router.route('/jobs/:id')
  .put(updateJob)
  .delete(deleteJob);

router.get('/jobs/:id/applicants', getJobApplicants);
router.put('/applications/:id/status', updateApplicantStatus);

module.exports = router;

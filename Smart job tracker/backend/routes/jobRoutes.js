const express = require('express');
const { 
  getJobs, 
  getJob, 
  addJob, 
  updateJob, 
  deleteJob, 
  getJobAnalytics,
  getJobReminders,
  syncJobStatus
} = require('../controllers/jobController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect); // All job routes are protected

router.route('/analytics').get(getJobAnalytics);
router.route('/reminders').get(getJobReminders);
router.route('/sync').post(syncJobStatus);

router.route('/')
  .get(getJobs)
  .post(addJob);

router.route('/:id')
  .get(getJob)
  .put(updateJob)
  .delete(deleteJob);

module.exports = router;

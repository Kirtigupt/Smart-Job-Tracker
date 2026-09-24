const express = require('express');
const router = express.Router();
const { searchJobs, getJobListing, toggleSaveJob, getSavedJobs, getAutocompleteSuggestions } = require('../controllers/jobSearchController');
const { applyToInternalJob } = require('../controllers/recruiterController');
const { protect } = require('../middleware/authMiddleware');

router.get('/autocomplete', protect, getAutocompleteSuggestions);
router.get('/', protect, searchJobs);
router.get('/saved', protect, getSavedJobs);
router.get('/:id', protect, getJobListing);
router.post('/:id/save', protect, toggleSaveJob);
router.post('/:id/apply', protect, applyToInternalJob);

module.exports = router;

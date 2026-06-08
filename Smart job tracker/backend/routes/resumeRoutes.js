const express = require('express');
const { analyzeResume, getResumeHistory, deleteResume, getRecommendations, buildAndAnalyzeResume } = require('../controllers/resumeController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.post('/analyze', protect, upload.single('resume'), analyzeResume);
router.post('/build', protect, buildAndAnalyzeResume);
router.get('/history', protect, getResumeHistory);
router.get('/recommendations', protect, getRecommendations);
router.delete('/:id', protect, deleteResume);

module.exports = router;

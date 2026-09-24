const express = require('express');
const { analyzeResume, getResumeHistory, getResumeById, updateResume, deleteResume, getRecommendations, buildAndAnalyzeResume, generateSummary, generateBulletPoints } = require('../controllers/resumeController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const { aiLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

router.post('/analyze', protect, aiLimiter, upload.single('resume'), analyzeResume);
router.post('/analyze-text', protect, aiLimiter, require('../controllers/resumeController').analyzeResumeText);
router.post('/build', protect, aiLimiter, buildAndAnalyzeResume);
router.post('/generate-summary', protect, aiLimiter, generateSummary);
router.post('/generate-bullet-points', protect, aiLimiter, generateBulletPoints);
router.get('/history', protect, getResumeHistory);
router.get('/recommendations', protect, getRecommendations);
router.get('/:id', protect, getResumeById);
router.put('/:id', protect, updateResume);
router.delete('/:id', protect, deleteResume);
router.post('/:id/duplicate', protect, require('../controllers/resumeController').duplicateResume);

module.exports = router;

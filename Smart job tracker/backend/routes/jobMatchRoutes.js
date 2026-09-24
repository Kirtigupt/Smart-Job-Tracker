const express = require('express');
const router = express.Router();
const { analyzeMatch, generateCoverLetter, getRecommendations } = require('../controllers/jobMatchController');
const { protect } = require('../middleware/authMiddleware');

router.post('/analyze', protect, analyzeMatch);
router.post('/cover-letter', protect, generateCoverLetter);
router.get('/recommendations', protect, getRecommendations);

module.exports = router;

const express = require('express');
const router = express.Router();
const { generateQuestions, evaluateAnswers, evaluateAndFollowup, saveResult, getHistory, getCompanyStats } = require('../controllers/interviewController');
const { protect } = require('../middleware/authMiddleware');

router.get('/company-stats', getCompanyStats);
router.post('/generate', generateQuestions);
router.post('/evaluate', evaluateAnswers);
router.post('/evaluate-and-followup', evaluateAndFollowup);
router.post('/save', protect, saveResult);
router.get('/history', protect, getHistory);

module.exports = router;

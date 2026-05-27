const express = require('express');
const router = express.Router();
const { generateQuestions, evaluateAnswers, saveResult, getHistory } = require('../controllers/interviewController');
const { protect } = require('../middleware/authMiddleware');

router.post('/generate', generateQuestions);
router.post('/evaluate', evaluateAnswers);
router.post('/save', protect, saveResult);
router.get('/history', protect, getHistory);

module.exports = router;

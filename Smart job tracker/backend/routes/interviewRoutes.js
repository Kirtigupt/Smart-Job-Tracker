const express = require('express');
const router = express.Router();
const { generateQuestions, evaluateAnswers } = require('../controllers/interviewController');

router.post('/generate', generateQuestions);
router.post('/evaluate', evaluateAnswers);

module.exports = router;

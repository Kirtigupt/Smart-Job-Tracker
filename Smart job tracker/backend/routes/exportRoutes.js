const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { generatePdf } = require('../controllers/exportController');

// Using post to accept large HTML payloads
router.post('/pdf', protect, generatePdf);

module.exports = router;

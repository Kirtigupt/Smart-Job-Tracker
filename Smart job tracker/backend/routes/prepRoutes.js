const express = require('express');
const { generatePrepGuide } = require('../controllers/prepController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

// Route accepts optional resume file upload along with fields
router.post('/generate', protect, upload.single('resume'), generatePrepGuide);

module.exports = router;

const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { getRoadmap, generateRoadmap, markComplete, getDSARoadmap, markDSAComplete, markDSAProblemComplete } = require('../controllers/roadmapController');

router.get('/', protect, getRoadmap);
router.post('/generate', protect, generateRoadmap);
router.put('/complete', protect, markComplete);

// DSA independent routes
router.get('/dsa', protect, getDSARoadmap);
router.put('/dsa/complete', protect, markDSAComplete);
router.put('/dsa/problem', protect, markDSAProblemComplete);

module.exports = router;

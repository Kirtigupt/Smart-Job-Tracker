const express = require('express');
const router = express.Router();
const { getProgressDashboard, downloadMonthlyReport } = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');

router.get('/progress', protect, getProgressDashboard);
router.get('/report', protect, downloadMonthlyReport);

module.exports = router;

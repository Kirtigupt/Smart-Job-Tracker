const express = require('express');
const { getCompanies, addCompany, deleteCompany, getQuestions, addQuestion, updateQuestion, deleteQuestion } = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const User = require('../models/User');

const router = express.Router();

const adminAuth = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (user && user.isAdmin) {
      next();
    } else {
      res.status(401).json({ message: 'Not authorized as an admin' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

router.use(protect, adminAuth);

router.route('/companies').get(getCompanies).post(addCompany);
router.route('/companies/:id').delete(deleteCompany);

router.route('/questions').get(getQuestions).post(addQuestion);
router.route('/questions/:id').put(updateQuestion).delete(deleteQuestion);

module.exports = router;

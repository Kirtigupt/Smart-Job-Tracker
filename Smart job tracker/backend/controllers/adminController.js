const Company = require('../models/Company');
const CompanyQuestion = require('../models/CompanyQuestion');
const User = require('../models/User');

// @desc    Get all companies
// @route   GET /api/admin/companies
// @access  Private/Admin
exports.getCompanies = async (req, res) => {
  try {
    const companies = await Company.find().sort({ name: 1 });
    res.json(companies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add a company
// @route   POST /api/admin/companies
// @access  Private/Admin
exports.addCompany = async (req, res) => {
  try {
    const { name, industry, description, logo } = req.body;
    const company = await Company.create({ name, industry, description, logo });
    res.status(201).json(company);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a company
// @route   DELETE /api/admin/companies/:id
// @access  Private/Admin
exports.deleteCompany = async (req, res) => {
  try {
    await Company.findByIdAndDelete(req.params.id);
    await CompanyQuestion.deleteMany({ companyId: req.params.id });
    res.json({ message: 'Company removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all questions (with pagination/filtering)
// @route   GET /api/admin/questions
// @access  Private/Admin
exports.getQuestions = async (req, res) => {
  try {
    const { companyId, category } = req.query;
    let query = {};
    if (companyId) query.companyId = companyId;
    if (category) query.category = category;

    const questions = await CompanyQuestion.find(query).populate('companyId', 'name').sort({ createdAt: -1 });
    res.json(questions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add a question
// @route   POST /api/admin/questions
// @access  Private/Admin
exports.addQuestion = async (req, res) => {
  try {
    const { companyId, role, domain, category, question, difficulty, source, expectedAnswer } = req.body;
    const newQ = await CompanyQuestion.create({
      companyId, role, domain, category, question, difficulty, source, expectedAnswer
    });
    const populated = await CompanyQuestion.findById(newQ._id).populate('companyId', 'name');
    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a question
// @route   DELETE /api/admin/questions/:id
// @access  Private/Admin
exports.deleteQuestion = async (req, res) => {
  try {
    await CompanyQuestion.findByIdAndDelete(req.params.id);
    res.json({ message: 'Question removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a question
// @route   PUT /api/admin/questions/:id
// @access  Private/Admin
exports.updateQuestion = async (req, res) => {
  try {
    const updated = await CompanyQuestion.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate('companyId', 'name');
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

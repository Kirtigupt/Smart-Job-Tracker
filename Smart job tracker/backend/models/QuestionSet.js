const mongoose = require('mongoose');

const QuestionSchema = new mongoose.Schema({
  question: String,
  difficulty: String,
  hint: String,
  company: String
});

const QuestionSetSchema = new mongoose.Schema({
  role: { type: String, required: true },
  experience: { type: String, required: true },
  techStack: String,
  technical: [QuestionSchema],
  hr: [QuestionSchema],
  behavioral: [QuestionSchema],
  systemDesign: [QuestionSchema],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('QuestionSet', QuestionSetSchema);

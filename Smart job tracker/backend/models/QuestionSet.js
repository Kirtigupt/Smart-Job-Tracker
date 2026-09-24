const mongoose = require('mongoose');

const QuestionSchema = new mongoose.Schema({
  question: String,
  difficulty: String,
  hint: String,
  company: String,
  sourceType: { type: String, default: 'AI Follow-Up Question' },
  originalId: { type: mongoose.Schema.Types.ObjectId, ref: 'CompanyQuestion' }
});

const QuestionSetSchema = new mongoose.Schema({
  role: { type: String, required: true },
  experience: { type: String, required: true },
  techStack: String,
  technical: [QuestionSchema],
  hr: [QuestionSchema],
  behavioral: [QuestionSchema],
  systemDesign: [QuestionSchema],
  companyAttributedCount: { type: Number, default: 0 },
  genericCuratedCount: { type: Number, default: 0 },
  aiQuestionCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('QuestionSet', QuestionSetSchema);

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Company = require('./models/Company');
const CompanyQuestion = require('./models/CompanyQuestion');

dotenv.config({ path: './.env' });

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected.');

    // 1. Elevate users to Admin
    await User.updateMany({}, { $set: { isAdmin: true } });
    console.log('All existing users elevated to admin.');

    // 2. Clear old data
    await Company.deleteMany({});
    await CompanyQuestion.deleteMany({});
    console.log('Old companies and questions cleared.');

    // 3. Create Companies
    const companies = await Company.insertMany([
      { name: 'Google', industry: 'Technology', description: 'Search and Ads giant.' },
      { name: 'Amazon', industry: 'Technology', description: 'E-commerce and cloud computing.' },
      { name: 'Microsoft', industry: 'Technology', description: 'Software and hardware.' },
      { name: 'Meta', industry: 'Technology', description: 'Social media and VR.' },
      { name: 'TCS', industry: 'IT Services', description: 'Global IT consulting.' }
    ]);
    console.log('Companies inserted.');

    const google = companies.find(c => c.name === 'Google');
    const amazon = companies.find(c => c.name === 'Amazon');
    const tcs = companies.find(c => c.name === 'TCS');

    // 4. Create Questions
    const questions = [
      {
        companyId: google._id,
        role: 'Software Engineer',
        domain: 'Frontend',
        category: 'technical',
        question: 'How does React Fiber work under the hood? Explain the reconciliation process.',
        difficulty: 'Hard',
        source: 'LeetCode Discuss',
        expectedAnswer: 'React Fiber is a reimplementation of Reacts core algorithm. It allows pause, resume, and abort of rendering work.'
      },
      {
        companyId: google._id,
        role: 'Software Engineer',
        domain: 'Backend',
        category: 'systemDesign',
        question: 'Design Google Search Auto-complete (Typeahead) system.',
        difficulty: 'Hard',
        source: 'Glassdoor',
        expectedAnswer: 'Use a Trie data structure. Cache top k elements at each node. Handle high write throughput with log aggregators.'
      },
      {
        companyId: amazon._id,
        role: 'Software Engineer',
        domain: 'Backend',
        category: 'behavioral',
        question: 'Tell me about a time you had to disagree and commit with your manager.',
        difficulty: 'Medium',
        source: 'Amazon LP',
        expectedAnswer: 'Use STAR method. Emphasize open communication, data-driven disagreement, and full commitment once a decision was made.'
      },
      {
        companyId: tcs._id,
        role: 'Software Developer',
        domain: 'Full Stack',
        category: 'technical',
        question: 'What are the main differences between Java and Python?',
        difficulty: 'Easy',
        source: 'GeeksforGeeks',
        expectedAnswer: 'Java is statically typed and compiled, Python is dynamically typed and interpreted.'
      }
    ];

    await CompanyQuestion.insertMany(questions);
    console.log('Company questions seeded.');

    console.log('Database seeded successfully!');
    process.exit();
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();

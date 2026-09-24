const mongoose = require('mongoose');
const dotenv = require('dotenv');
const CompanyQuestion = require('./models/CompanyQuestion');

dotenv.config({ path: './.env' });

const runPurge = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected.');

    const result = await CompanyQuestion.deleteMany({});
    console.log(`Successfully purged ${result.deletedCount} fake company questions.`);

    process.exit(0);
  } catch (error) {
    console.error('Error purging data:', error);
    process.exit(1);
  }
};

runPurge();

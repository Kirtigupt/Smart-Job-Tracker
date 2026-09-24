const mongoose = require('mongoose');
const CompanyQuestion = require('./models/CompanyQuestion');
const Company = require('./models/Company');

async function run() {
  await mongoose.connect('mongodb+srv://kirtigupta6930_db_user:Radhika15@cluster0.3gxkmqr.mongodb.net/interview_genius?appName=Cluster0');
  
  const allCompanies = await Company.find();
  const results = {};
  
  const totalVerified = await CompanyQuestion.countDocuments({ isCompanyAttributed: true, isVerified: true });
  const totalGeneric = await CompanyQuestion.countDocuments({ isCompanyAttributed: false });
  
  for (const c of allCompanies) {
    const count = await CompanyQuestion.countDocuments({ companyId: c._id, isCompanyAttributed: true, isVerified: true });
    results[c.name] = count;
  }
  
  console.log(JSON.stringify({ totalVerified, totalGeneric, companies: results }));
  process.exit(0);
}

run().catch(console.error);

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const { OpenAI } = require('openai');
const Company = require('./models/Company');
const CompanyQuestion = require('./models/CompanyQuestion');

dotenv.config({ path: './.env' });

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const companiesToSeed = [
  { name: 'Google', count: 100 },
  { name: 'Amazon', count: 100 },
  { name: 'Microsoft', count: 100 },
  { name: 'Meta', count: 100 },
  { name: 'Adobe', count: 50 },
  { name: 'Uber', count: 50 },
  { name: 'Atlassian', count: 50 },
  { name: 'Oracle', count: 50 },
  { name: 'Salesforce', count: 50 },
  { name: 'TCS', count: 50 },
  { name: 'Infosys', count: 50 },
  { name: 'Wipro', count: 50 },
  { name: 'Accenture', count: 50 },
  { name: 'Cognizant', count: 50 },
  { name: 'Capgemini', count: 50 },
  { name: 'Deloitte', count: 50 },
  { name: 'HCL', count: 50 },
  { name: 'Tech Mahindra', count: 50 },
  { name: 'Flipkart', count: 50 },
  { name: 'Razorpay', count: 50 }
];

const categories = ['technical', 'coding', 'systemDesign', 'behavioral', 'hr'];

const generateQuestionsForCompany = async (companyName, totalCount) => {
  let questions = [];
  const batchSize = 10;
  // Distribute total count equally among categories
  const countPerCategory = Math.max(1, Math.floor(totalCount / categories.length));

  for (const category of categories) {
    let generatedForCat = 0;
    while (generatedForCat < countPerCategory) {
      const remaining = countPerCategory - generatedForCat;
      const targetCount = remaining > batchSize ? batchSize : remaining;
      
      try {
        console.log(`[${companyName}] Generating ${targetCount} ${category} questions...`);
        const prompt = `You are an expert technical interviewer gathering real-world interview questions frequently asked at ${companyName}.
Generate exactly ${targetCount} unique interview questions for the category "${category}".
Ensure the questions are highly specific to ${companyName}'s interview patterns (e.g., Leadership Principles for Amazon, Googliness for Google).
Respond ONLY with a valid JSON array of objects. Do not use markdown backticks.
Each object must have exactly these keys:
- "role": (string, e.g., "Software Engineer", "Frontend Developer", "Data Engineer")
- "domain": (string, e.g., "Backend", "Frontend", "Full Stack", "Data")
- "category": (must be exactly "${category}")
- "question": (string, the detailed interview question)
- "difficulty": (string, "Easy", "Medium", or "Hard")
- "expectedAnswer": (string, a concise but detailed expected answer or hint)
- "source": (string, e.g., "LeetCode Discuss", "Glassdoor", "Company Portal")`;

        const response = await openai.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.7,
        });

        const content = response.choices[0].message.content.trim();
        const jsonStr = content.replace(/^```json?\s*/i, '').replace(/\s*```$/i, '').trim();
        
        let parsed = JSON.parse(jsonStr);
        if (!Array.isArray(parsed)) {
          if (parsed.questions && Array.isArray(parsed.questions)) {
             parsed = parsed.questions;
          } else {
             parsed = [parsed];
          }
        }

        questions = questions.concat(parsed);
        generatedForCat += parsed.length;

        // Rate limit sleep
        await new Promise(res => setTimeout(res, 2000));
      } catch (error) {
        console.error(`Error generating for ${companyName} - ${category}:`, error.message);
        // Sleep longer on error and retry
        await new Promise(res => setTimeout(res, 5000));
      }
    }
  }
  return questions;
};

const runSeeder = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected.');

    for (const req of companiesToSeed) {
      let company = await Company.findOne({ name: req.name });
      if (!company) {
        company = await Company.create({ name: req.name, industry: 'Technology', description: `Pre-seeded company profile for ${req.name}` });
      }

      console.log(`\n--- Starting generation for ${req.name} (${req.count} questions) ---`);
      const questionsData = await generateQuestionsForCompany(req.name, req.count);
      
      if (questionsData.length > 0) {
        const docs = questionsData.map(q => ({
          companyId: company._id,
          role: q.role || 'Software Engineer',
          domain: q.domain || 'Backend',
          category: q.category || 'technical',
          question: q.question,
          difficulty: ['Easy', 'Medium', 'Hard'].includes(q.difficulty) ? q.difficulty : 'Medium',
          source: q.source || 'AI Generation',
          expectedAnswer: q.expectedAnswer || ''
        }));

        await CompanyQuestion.insertMany(docs);
        console.log(`✅ Successfully seeded ${docs.length} questions for ${req.name}.`);
      }
    }

    console.log('\n🎉 Massive Data Seeding Completed Successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Fatal Error:', error);
    process.exit(1);
  }
};

runSeeder();

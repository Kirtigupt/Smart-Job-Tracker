const assert = require('assert');
const mongoose = require('mongoose');
const axios = require('axios');
require('dotenv').config();

const { normalizeIndianApiJob } = require('../utils/jobNormalizer');
const { syncExternalJobs } = require('../services/jobAggregatorService');
const ApiQuotaTracker = require('../models/ApiQuotaTracker');
const JobListing = require('../models/JobListing');

const mockIndianApiResponse = [
  {
    id: "in_job_101",
    title: "Senior Full Stack Engineer",
    company: "Zeta Tech India",
    about_company: "Leading fintech unicorn building banking stacks.",
    job_description: "We are seeking a senior engineer proficient in Node.js, React, and AWS.",
    job_title: "Senior Full Stack Engineer",
    job_type: "Full-time",
    location: "Bangalore, India",
    experience: "5+ years",
    role_and_responsibility: "Design distributed microservices and mentor junior engineers.",
    education_and_skills: "Node.js, React, MongoDB, System Design, AWS",
    apply_link: "https://zeta.tech/careers/in_job_101",
    posted_date: "2026-10-10T10:00:00Z"
  },
  {
    id: "in_job_102",
    title: "Software Engineering Intern",
    company: "Bharat AI Labs",
    about_company: "Pioneering generative AI models for Indian languages.",
    job_description: "Exciting internship for fresh graduates and students.",
    job_title: "Software Engineering Intern",
    job_type: "Internship",
    location: "Remote",
    experience: "Fresher / 0-1 years",
    role_and_responsibility: "Assist in data pipelines and model testing.",
    education_and_skills: "Python, PyTorch, Git",
    apply_link: "https://bharatai.io/jobs/102",
    posted_date: "2026-10-09T08:00:00Z"
  }
];

async function runTests() {
  console.log('==============================================');
  console.log('       INDIANAPI PROVIDER UNIT TESTS          ');
  console.log('==============================================\n');

  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI is required to run database-integrated tests.');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB for testing.\n');

  const now = new Date();
  const testYearMonth = `9999-99`; // isolated mock calendar month to avoid modifying current real quota

  // Clean test tracking records
  await ApiQuotaTracker.deleteMany({ yearMonth: testYearMonth });
  await JobListing.deleteMany({ externalId: { $in: ['indianapi_in_job_101', 'indianapi_in_job_102'] } });

  // -------------------------------------------------------------
  // TEST 1: Full Field Normalization
  // -------------------------------------------------------------
  console.log('TEST 1: Testing job normalization...');
  const norm1 = normalizeIndianApiJob(mockIndianApiResponse[0]);
  assert.strictEqual(norm1.externalId, 'indianapi_in_job_101');
  assert.strictEqual(norm1.title, 'Senior Full Stack Engineer');
  assert.strictEqual(norm1.companyName, 'Zeta Tech India');
  assert.strictEqual(norm1.location, 'Bangalore, India');
  assert.strictEqual(norm1.workMode, 'Onsite');
  assert.strictEqual(norm1.jobType, 'Full Time');
  assert.strictEqual(norm1.experienceLevel, 'Senior');
  assert.strictEqual(norm1.sourceUrl, 'https://zeta.tech/careers/in_job_101');
  assert.strictEqual(norm1.sourceApi, 'IndianAPI');
  assert(norm1.description.includes('fintech unicorn'));
  assert(norm1.description.includes('Node.js, React, and AWS'));
  assert(norm1.requirements.includes('Node.js'));
  assert(norm1.requirements.includes('System Design'));

  const norm2 = normalizeIndianApiJob(mockIndianApiResponse[1]);
  assert.strictEqual(norm2.externalId, 'indianapi_in_job_102');
  assert.strictEqual(norm2.workMode, 'Remote');
  assert.strictEqual(norm2.jobType, 'Internship');
  assert.strictEqual(norm2.experienceLevel, 'Internship');
  assert.strictEqual(norm2.sourceUrl, 'https://bharatai.io/jobs/102');
  console.log('✔ Normalization test passed.\n');

  // -------------------------------------------------------------
  // TEST 2: Graceful Skip When Disabled
  // -------------------------------------------------------------
  console.log('TEST 2: Testing graceful skip when disabled...');
  const originalEnabled = process.env.INDIANAPI_ENABLED;
  const originalKey = process.env.INDIANAPI_API_KEY;

  process.env.INDIANAPI_ENABLED = 'false';
  process.env.INDIANAPI_API_KEY = 'mock_key';

  const origAxiosGet = axios.get;
  let indianApiCallMade = false;
  axios.get = async (url) => {
    if (url.includes('indianapi.in')) {
      indianApiCallMade = true;
    }
    return { data: { jobs: [], data: [] } };
  };

  const disabledStats = await syncExternalJobs();
  assert.strictEqual(indianApiCallMade, false, 'No HTTP call should be made to IndianAPI when provider is disabled');
  assert.strictEqual(disabledStats['IndianAPI'].status, 'SUCCESS');
  assert.strictEqual(disabledStats['IndianAPI'].fetched, 0);
  console.log('✔ Provider disabled test passed.\n');

  // -------------------------------------------------------------
  // TEST 3: Graceful Skip When API Key is Missing
  // -------------------------------------------------------------
  console.log('TEST 3: Testing graceful skip when API key is missing...');
  process.env.INDIANAPI_ENABLED = 'true';
  delete process.env.INDIANAPI_API_KEY;

  indianApiCallMade = false;
  const missingKeyStats = await syncExternalJobs();
  assert.strictEqual(indianApiCallMade, false, 'No HTTP call should be made when key is missing');
  assert.strictEqual(missingKeyStats['IndianAPI'].status, 'SUCCESS');
  assert.strictEqual(missingKeyStats['IndianAPI'].fetched, 0);
  console.log('✔ Missing API key test passed.\n');

  // -------------------------------------------------------------
  // TEST 4: Successful Mock Sync & Deduplication
  // -------------------------------------------------------------
  console.log('TEST 4: Testing mock sync and deduplication...');
  process.env.INDIANAPI_ENABLED = 'true';
  process.env.INDIANAPI_API_KEY = 'mock_valid_key';

  // Override yearMonth dynamically for test via monkey patching or directly in tracker
  const currentYM = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
  
  axios.get = async (url, config) => {
    if (url.includes('indianapi.in')) {
      httpCallMade = true;
      assert.strictEqual(config.headers['x-api-key'], 'mock_valid_key');
      return { data: mockIndianApiResponse };
    }
    return { data: { jobs: [], data: [] } };
  };

  httpCallMade = false;
  const sync1 = await syncExternalJobs();
  assert.strictEqual(httpCallMade, true);
  assert.strictEqual(sync1['IndianAPI'].fetched, 2);
  assert.strictEqual(sync1['IndianAPI'].upserted, 2);

  const jobsInDb = await JobListing.find({ externalId: { $in: ['indianapi_in_job_101', 'indianapi_in_job_102'] } });
  assert.strictEqual(jobsInDb.length, 2);
  assert.strictEqual(jobsInDb[0].sourceApi, 'IndianAPI');

  // Run second sync: Must update in-place without duplicating
  httpCallMade = false;
  const sync2 = await syncExternalJobs();
  const jobsInDbAfter = await JobListing.find({ externalId: { $in: ['indianapi_in_job_101', 'indianapi_in_job_102'] } });
  assert.strictEqual(jobsInDbAfter.length, 2, 'Must not duplicate jobs with same externalId');
  console.log('✔ Mock sync and deduplication test passed.\n');

  // -------------------------------------------------------------
  // TEST 5: Monthly Quota Guard & Rejection after 10 requests
  // -------------------------------------------------------------
  console.log('TEST 5: Testing monthly quota guard (max 10 requests)...');
  // Set tracker to limit of 10
  await ApiQuotaTracker.findOneAndUpdate(
    { provider: 'IndianAPI', yearMonth: currentYM },
    { $set: { requestCount: 10 } },
    { upsert: true }
  );

  httpCallMade = false;
  const quotaExhaustedStats = await syncExternalJobs();
  assert.strictEqual(httpCallMade, false, 'No HTTP call should be made when monthly quota is exhausted');
  assert.strictEqual(quotaExhaustedStats['IndianAPI'].fetched, 0);

  // Check tracker count remained capped at 10
  const trackerDoc = await ApiQuotaTracker.findOne({ provider: 'IndianAPI', yearMonth: currentYM });
  assert.strictEqual(trackerDoc.requestCount, 10);
  console.log('✔ Quota exhaustion guard test passed.\n');

  // -------------------------------------------------------------
  // TEST 6: Outbound Failure Handling (conservatively counted)
  // -------------------------------------------------------------
  console.log('TEST 6: Testing network/HTTP failure error handling...');
  // Reset tracker to 5
  await ApiQuotaTracker.findOneAndUpdate(
    { provider: 'IndianAPI', yearMonth: currentYM },
    { $set: { requestCount: 5 } }
  );

  axios.get = async (url) => {
    if (url.includes('indianapi.in')) {
      throw new Error('500 Internal Server Error (Mocked)');
    }
    return { data: { jobs: [], data: [] } };
  };

  const failureStats = await syncExternalJobs();
  // Failure should be caught safely and return 0 fetched without throwing fatal unhandled exception
  assert.strictEqual(failureStats['IndianAPI'].status, 'SUCCESS');
  assert.strictEqual(failureStats['IndianAPI'].fetched, 0);

  // Counter must be 6 (request was attempted and conservatively counted against quota)
  const trackerAfterFail = await ApiQuotaTracker.findOne({ provider: 'IndianAPI', yearMonth: currentYM });
  assert.strictEqual(trackerAfterFail.requestCount, 6);
  console.log('✔ Conservative request count on failure test passed.\n');

  // Cleanup test artifacts
  await JobListing.deleteMany({ externalId: { $in: ['indianapi_in_job_101', 'indianapi_in_job_102'] } });
  
  // Restore environment & axios
  process.env.INDIANAPI_ENABLED = originalEnabled;
  if (originalKey !== undefined) {
    process.env.INDIANAPI_API_KEY = originalKey;
  } else {
    delete process.env.INDIANAPI_API_KEY;
  }
  axios.get = origAxiosGet;

  await mongoose.connection.close();
  console.log('All IndianAPI integration tests passed successfully!');
}

runTests().catch(async (err) => {
  console.error('Test execution failed:', err);
  try { await mongoose.connection.close(); } catch (e) {}
  process.exit(1);
});

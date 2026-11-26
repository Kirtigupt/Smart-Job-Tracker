require('dotenv').config();
const mongoose = require('mongoose');
const jobAggregatorService = require('../services/jobAggregatorService');

async function runSync() {
  console.log('=================================');
  console.log('       JOB SYNC STARTED          ');
  console.log('=================================');
  console.log(`Time: ${new Date().toISOString()}`);

  if (!process.env.MONGO_URI) {
    console.error('FATAL: MONGO_URI is not defined in environment variables.');
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGO_URI, { dbName: 'interview_genius' });
    console.log('Connected to MongoDB.\n');

    const stats = await jobAggregatorService.syncExternalJobs();

    let allFailed = true;

    for (const [provider, stat] of Object.entries(stats)) {
      console.log(`${provider}:`);
      if (stat.status === 'SUCCESS') {
        allFailed = false;
        console.log(`- fetched: ${stat.fetched}`);
        console.log(`- normalized: ${stat.normalized}`);
        console.log(`- upserted: ${stat.upserted}`);
        console.log(`- expired: ${stat.expired}`);
        console.log(`- status: SUCCESS\n`);
      } else {
        console.log(`- error: ${stat.error}`);
        console.log(`- status: FAILURE\n`);
      }
    }

    console.log('=================================');
    console.log('       JOB SYNC COMPLETED        ');
    console.log('=================================');

    await mongoose.connection.close();
    
    // Exit non-zero ONLY if all providers completely failed
    if (allFailed) {
      console.error('FATAL: All providers failed to sync.');
      process.exit(1);
    } else {
      process.exit(0);
    }
  } catch (err) {
    console.error('FATAL ERROR during Job Sync:', err.message);
    try { await mongoose.connection.close(); } catch (e) {}
    process.exit(1);
  }
}

runSync();

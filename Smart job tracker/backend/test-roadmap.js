const http = require('http');

async function request(path, method, data, token) {
  return new Promise((resolve, reject) => {
    const dataStr = data ? JSON.stringify(data) : '';
    const options = {
      hostname: '127.0.0.1',
      port: 5000,
      path: '/api' + path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      }
    };
    if (token) options.headers['Authorization'] = 'Bearer ' + token;
    if (dataStr) options.headers['Content-Length'] = Buffer.byteLength(dataStr);

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(body) });
        } catch (e) {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });

    req.on('error', e => reject(e));
    if (dataStr) req.write(dataStr);
    req.end();
  });
}

async function runTest() {
  try {
    const mongoose = require('mongoose');
    await mongoose.connect('mongodb+srv://kirtigupta6930_db_user:Radhika15@cluster0.3gxkmqr.mongodb.net/interview_genius?appName=Cluster0');
    
    const User = require('./models/User');
    const user = await User.findOne();
    if (!user) throw new Error('No user found to test with');
    
    const jwt = require('jsonwebtoken');
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'supersecretjwtkey_for_job_tracker_123', { expiresIn: '1h' });

    console.log('--- TEST 1: GENERATE ROADMAP ---');
    const genRes = await request('/roadmap/generate', 'POST', { targetRole: 'Data Science' }, token);
    console.log('Generate Status:', genRes.status);
    
    const roadmap = genRes.data;
    if (!roadmap || !roadmap.beginnerNodes) {
      console.log('Failed to generate roadmap', roadmap);
      process.exit(1);
    }
    
    const allTopics = [...roadmap.beginnerNodes, ...roadmap.intermediateNodes, ...roadmap.advancedNodes];
    console.log(`Generated ${allTopics.length} total topics for Full Stack Developer.`);
    
    console.log('\n--- TOPICS LIST ---');
    console.log('Beginner:');
    roadmap.beginnerNodes.forEach(n => console.log('  - ' + n.title));
    console.log('Intermediate:');
    roadmap.intermediateNodes.forEach(n => console.log('  - ' + n.title));
    console.log('Advanced:');
    roadmap.advancedNodes.forEach(n => console.log('  - ' + n.title));

    console.log('\n--- TEST 2: MARK COMPLETE ---');
    const firstNodeId = roadmap.beginnerNodes[0].id;
    console.log('Completing node:', firstNodeId);
    const compRes = await request('/roadmap/complete', 'PUT', { nodeId: firstNodeId, isComplete: true }, token);
    console.log('Complete Status:', compRes.status);
    console.log('Completed Nodes Array:', compRes.data.completedNodes);

    console.log('\n--- TEST 3: FETCH PERSISTED ROADMAP ---');
    const fetchRes = await request('/roadmap', 'GET', null, token);
    console.log('Fetch Status:', fetchRes.status);
    console.log('Persisted Completed Nodes:', fetchRes.data.completedNodes);

    process.exit(0);
  } catch (err) {
    console.error('Test Failed:', err);
    process.exit(1);
  }
}

runTest();

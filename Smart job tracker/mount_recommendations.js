const fs = require('fs');

let serverJs = fs.readFileSync('backend/server.js', 'utf8');

if (!serverJs.includes('/api/recommendations')) {
  serverJs = serverJs.replace(
    "const adminResourceRoutes = require('./routes/adminResourceRoutes');", 
    "const adminResourceRoutes = require('./routes/adminResourceRoutes');\nconst recommendationRoutes = require('./routes/recommendationRoutes');"
  );
  
  serverJs = serverJs.replace(
    "app.use('/api/admin', adminResourceRoutes);", 
    "app.use('/api/admin', adminResourceRoutes);\napp.use('/api/recommendations', recommendationRoutes);"
  );

  fs.writeFileSync('backend/server.js', serverJs, 'utf8');
  console.log('Mounted /api/recommendations');
} else {
  console.log('Already mounted');
}

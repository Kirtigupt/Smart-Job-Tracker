const fs = require('fs');

let serverJs = fs.readFileSync('backend/server.js', 'utf8');

if (!serverJs.includes('/api/analytics')) {
  serverJs = serverJs.replace(
    "const recommendationRoutes = require('./routes/recommendationRoutes');", 
    "const recommendationRoutes = require('./routes/recommendationRoutes');\nconst analyticsRoutes = require('./routes/analyticsRoutes');"
  );
  
  serverJs = serverJs.replace(
    "app.use('/api/recommendations', recommendationRoutes);", 
    "app.use('/api/recommendations', recommendationRoutes);\napp.use('/api/analytics', analyticsRoutes);"
  );

  fs.writeFileSync('backend/server.js', serverJs, 'utf8');
  console.log('Mounted /api/analytics');
} else {
  console.log('Already mounted');
}

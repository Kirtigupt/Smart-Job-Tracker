const fs = require('fs');

let serverJs = fs.readFileSync('backend/server.js', 'utf8');

if (!serverJs.includes("const { apiLimiter, authLimiter } = require('./middleware/rateLimiter');")) {
  serverJs = serverJs.replace(
    "const app = express();",
    "const app = express();\nconst { apiLimiter, authLimiter } = require('./middleware/rateLimiter');"
  );
  
  // Apply limiters
  serverJs = serverJs.replace(
    "app.use('/api/auth', authRoutes);",
    "app.use('/api/', apiLimiter);\napp.use('/api/auth', authLimiter, authRoutes);"
  );

  fs.writeFileSync('backend/server.js', serverJs, 'utf8');
  console.log('Applied limiters in server.js');
} else {
  console.log('Already applied');
}

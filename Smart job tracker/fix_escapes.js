const fs = require('fs');

const files = [
  'frontend/src/pages/JobRecommendations.jsx',
  'frontend/src/pages/AdminDashboard.jsx',
  'frontend/src/pages/AdminResources.jsx'
];

for (const file of files) {
  try {
    let content = fs.readFileSync(file, 'utf8');
    // replace \` with ` and \$ with $
    content = content.replace(/\\`/g, '`');
    content = content.replace(/\\\$/g, '$');
    fs.writeFileSync(file, content, 'utf8');
    console.log(`Fixed escaping in ${file}`);
  } catch (e) {
    console.error(`Error processing ${file}:`, e.message);
  }
}

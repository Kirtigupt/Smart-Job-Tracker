const fs = require('fs');

let appJs = fs.readFileSync('frontend/src/App.jsx', 'utf8');

if (!appJs.includes('AdminResources')) {
  // Import
  appJs = appJs.replace(
    "import CareerRoadmap from './pages/CareerRoadmap';", 
    "import CareerRoadmap from './pages/CareerRoadmap';\nimport AdminResources from './pages/AdminResources';"
  );
  
  // Route
  appJs = appJs.replace(
    "<Route path=\"/roadmap\" element={<CareerRoadmap />} />", 
    "<Route path=\"/roadmap\" element={<CareerRoadmap />} />\n              <Route path=\"/admin/resources\" element={<AdminResources />} />"
  );

  fs.writeFileSync('frontend/src/App.jsx', appJs, 'utf8');
  console.log('Added AdminResources to App.jsx');
} else {
  console.log('AdminResources already in App.jsx');
}

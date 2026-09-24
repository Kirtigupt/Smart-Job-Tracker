const fs = require('fs');

let appJs = fs.readFileSync('frontend/src/App.jsx', 'utf8');

if (!appJs.includes('JobRecommendations')) {
  // Import
  appJs = appJs.replace(
    "import JobList from './pages/JobList';", 
    "import JobList from './pages/JobList';\nimport JobRecommendations from './pages/JobRecommendations';"
  );
  
  // Route
  appJs = appJs.replace(
    "<Route path=\"/jobs\" element={<ProtectedRoute><AppLayout><JobList /></AppLayout></ProtectedRoute>} />", 
    "<Route path=\"/jobs\" element={<ProtectedRoute><AppLayout><JobList /></AppLayout></ProtectedRoute>} />\n              <Route path=\"/jobs/discover\" element={<ProtectedRoute><AppLayout><JobRecommendations /></AppLayout></ProtectedRoute>} />"
  );

  fs.writeFileSync('frontend/src/App.jsx', appJs, 'utf8');
  console.log('Added JobRecommendations to App.jsx');
} else {
  console.log('JobRecommendations already in App.jsx');
}

let sidebarJs = fs.readFileSync('frontend/src/components/Sidebar.jsx', 'utf8');
if (!sidebarJs.includes('/jobs/discover')) {
  sidebarJs = sidebarJs.replace(
    "{ icon: Search, label: 'Find Jobs', path: '/jobs/search' },",
    "{ icon: Search, label: 'Discover Jobs', path: '/jobs/discover' },"
  );
  sidebarJs = sidebarJs.replace(
    "{ icon: Briefcase, label: 'Jobs', path: '/jobs' },",
    "{ icon: Search, label: 'Discover Jobs', path: '/jobs/discover' },\n  { icon: Briefcase, label: 'Jobs Tracker', path: '/jobs' },"
  );
  fs.writeFileSync('frontend/src/components/Sidebar.jsx', sidebarJs, 'utf8');
  console.log('Added Discover Jobs to Sidebar.jsx');
}

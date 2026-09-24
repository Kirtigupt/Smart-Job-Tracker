const fs = require('fs');
let content = fs.readFileSync('frontend/src/pages/CareerRoadmap.jsx', 'utf8');

// Replace handleNodeClick
const newHandleNodeClick = `
  const navigate = useNavigate(); // Needs to be added to component

  const handleNodeClick = (node) => {
    navigate(\`/learning-module/\${encodeURIComponent(selectedDomain)}/\${encodeURIComponent(node.title)}\`);
  };
`;

content = content.replace(/const handleNodeClick = async \(node\) => \{[\s\S]*?setIsLoadingTopic\(false\);\n\s*\}\n\s*\};/, `const handleNodeClick = (node) => {\n    navigate(\`/learning-module/\${encodeURIComponent(selectedDomain)}/\${encodeURIComponent(node.title)}\`);\n  };`);

// Add useNavigate to import and component
if (!content.includes('useNavigate')) {
  content = content.replace("import React, { useState, useEffect } from 'react';", "import React, { useState, useEffect } from 'react';\nimport { useNavigate } from 'react-router-dom';");
}

if (!content.includes('const navigate = useNavigate();')) {
  content = content.replace('const [activeNode, setActiveNode] = useState(null);', 'const [activeNode, setActiveNode] = useState(null);\n  const navigate = useNavigate();');
}

// Remove the entire AnimatePresence Side Panel Modal
content = content.replace(/\{\/\* Side Panel Modal for Node Details \*\/\}\s*<AnimatePresence>[\s\S]*?<\/AnimatePresence>/, '');

fs.writeFileSync('frontend/src/pages/CareerRoadmap.jsx', content, 'utf8');
console.log('Successfully updated CareerRoadmap.jsx');

const fs = require('fs');

const adminResourceRoutes = `const express = require('express');
const router = express.Router();
const LearningResource = require('../models/LearningResource');
const { validateLinksForResource } = require('../utils/linkValidator');

// Get all resources
router.get('/resources', async (req, res) => {
  try {
    const resources = await LearningResource.find().sort({ domain: 1, skillName: 1 });
    res.json(resources);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update a resource
router.put('/resources/:id', async (req, res) => {
  try {
    const updated = await LearningResource.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Validate links for a resource
router.post('/resources/:id/validate', async (req, res) => {
  try {
    const resource = await LearningResource.findById(req.params.id);
    if (!resource) return res.status(404).json({ error: 'Resource not found' });
    
    const updatedResource = await validateLinksForResource(resource);
    res.json(updatedResource);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Validate ALL resources (Background task style)
router.post('/resources/validate-all', async (req, res) => {
  try {
    res.json({ message: 'Validation started in background' });
    const resources = await LearningResource.find();
    for (const res of resources) {
      await validateLinksForResource(res);
    }
  } catch (err) {
    console.error("Bulk validation error", err);
  }
});

module.exports = router;
`;

fs.writeFileSync('backend/routes/adminResourceRoutes.js', adminResourceRoutes, 'utf8');

// Mount in server.js
let serverJs = fs.readFileSync('backend/server.js', 'utf8');
if (!serverJs.includes('/api/admin')) {
  serverJs = serverJs.replace(
    "const exportRoutes = require('./routes/exportRoutes');", 
    "const exportRoutes = require('./routes/exportRoutes');\nconst adminResourceRoutes = require('./routes/adminResourceRoutes');"
  );
  serverJs = serverJs.replace(
    "app.use('/api/export', exportRoutes);", 
    "app.use('/api/export', exportRoutes);\napp.use('/api/admin', adminResourceRoutes);"
  );
  fs.writeFileSync('backend/server.js', serverJs, 'utf8');
}
console.log('Successfully setup Admin Resource Routes');

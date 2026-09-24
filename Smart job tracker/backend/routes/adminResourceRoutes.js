const express = require('express');
const router = express.Router();
const LearningResource = require('../models/LearningResource');
const { validateLinksForResource } = require('../utils/linkValidator');
const { protect, admin } = require('../middleware/authMiddleware');

// Get all resources
router.get('/resources', protect, admin, async (req, res) => {
  try {
    const resources = await LearningResource.find().sort({ domain: 1, skillName: 1 });
    res.json(resources);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update a resource
router.put('/resources/:id', protect, admin, async (req, res) => {
  try {
    const updated = await LearningResource.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Validate links for a resource
router.post('/resources/:id/validate', protect, admin, async (req, res) => {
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
router.post('/resources/validate-all', protect, admin, async (req, res) => {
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

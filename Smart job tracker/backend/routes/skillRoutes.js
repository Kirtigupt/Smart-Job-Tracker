const express = require('express');
const { getAllSkills, addSkill, updateSkill } = require('../controllers/skillController');
const router = express.Router();

router.get('/', getAllSkills);
router.post('/', addSkill);
router.put('/:id', updateSkill);

module.exports = router;

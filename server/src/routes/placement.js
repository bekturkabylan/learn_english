const express = require('express');
const router = express.Router();
const { getQuestions, submitTest } = require('../controllers/placementController');
const { auth } = require('../middleware/auth');

router.get('/questions', auth, getQuestions);
router.post('/submit', auth, submitTest);

module.exports = router;

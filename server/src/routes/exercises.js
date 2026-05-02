const express = require('express');
const router = express.Router();
const { getExercisesByLesson, submitAnswers } = require('../controllers/exerciseController');
const { auth } = require('../middleware/auth');

router.get('/lesson/:lessonId', auth, getExercisesByLesson);
router.post('/submit', auth, submitAnswers);

module.exports = router;

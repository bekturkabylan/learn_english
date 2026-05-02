const express = require('express');
const router = express.Router();
const { getProgress, getLessonProgress } = require('../controllers/progressController');
const { auth } = require('../middleware/auth');

router.get('/', auth, getProgress);
router.get('/lesson/:lessonId', auth, getLessonProgress);

module.exports = router;

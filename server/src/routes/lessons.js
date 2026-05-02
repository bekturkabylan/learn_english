const express = require('express');
const router = express.Router();
const { getLessons, getLessonById, getLevelsSummary } = require('../controllers/lessonController');
const { auth } = require('../middleware/auth');

router.get('/', auth, getLessons);
router.get('/levels/summary', auth, getLevelsSummary);
router.get('/:id', auth, getLessonById);

module.exports = router;

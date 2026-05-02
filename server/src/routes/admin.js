const express = require('express');
const router = express.Router();
const Lesson = require('../models/Lesson');
const Word = require('../models/Word');
const { auth, requireAdmin } = require('../middleware/auth');

// Apply admin protection to all routes
router.use(auth, requireAdmin);

// --- Lessons ---

// POST /api/admin/lessons
router.post('/lessons', async (req, res) => {
  try {
    const lesson = new Lesson(req.body);
    await lesson.save();
    res.status(201).json(lesson);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// GET /api/admin/lessons
router.get('/lessons', async (req, res) => {
  try {
    const lessons = await Lesson.find().populate('vocabulary');
    res.json(lessons);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/admin/lessons/:id
router.put('/lessons/:id', async (req, res) => {
  try {
    const lesson = await Lesson.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!lesson) return res.status(404).json({ message: 'Lesson not found' });
    res.json(lesson);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/admin/lessons/:id
router.delete('/lessons/:id', async (req, res) => {
  try {
    const lesson = await Lesson.findByIdAndDelete(req.params.id);
    if (!lesson) return res.status(404).json({ message: 'Lesson not found' });
    res.json({ message: 'Lesson deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- Vocabulary (Words) ---

// POST /api/admin/words
router.post('/words', async (req, res) => {
  try {
    const word = new Word(req.body);
    await word.save();
    res.status(201).json(word);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// GET /api/admin/words
router.get('/words', async (req, res) => {
  try {
    const words = await Word.find();
    res.json(words);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/admin/words/:id
router.put('/words/:id', async (req, res) => {
  try {
    const word = await Word.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!word) return res.status(404).json({ message: 'Word not found' });
    res.json(word);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/admin/words/:id
router.delete('/words/:id', async (req, res) => {
  try {
    const word = await Word.findByIdAndDelete(req.params.id);
    if (!word) return res.status(404).json({ message: 'Word not found' });
    res.json({ message: 'Word deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

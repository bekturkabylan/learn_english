const Lesson = require('../models/Lesson');
const Exercise = require('../models/Exercise');

// GET /api/lessons
const getLessons = async (req, res) => {
  try {
    const { level, page = 1, limit = 20 } = req.query;
    const filter = { isPublished: true };
    if (level) filter.level = level;

    const lessons = await Lesson.find(filter)
      .select('-exercises -vocabulary -grammar')
      .sort({ level: 1, order: 1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Lesson.countDocuments(filter);

    res.json({ lessons, total, page: Number(page), totalPages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/lessons/:id
const getLessonById = async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.id).populate('exercises');
    if (!lesson) return res.status(404).json({ message: 'Lesson not found' });
    res.json(lesson);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/lessons/levels/summary
const getLevelsSummary = async (req, res) => {
  try {
    const levels = ['A1', 'A2', 'B1', 'B2', 'C1'];
    const summary = await Promise.all(
      levels.map(async (level) => {
        const count = await Lesson.countDocuments({ level, isPublished: true });
        return { level, count };
      })
    );
    res.json(summary);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getLessons, getLessonById, getLevelsSummary };

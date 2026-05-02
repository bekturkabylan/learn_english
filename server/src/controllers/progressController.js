const Result = require('../models/Result');
const User = require('../models/User');
const Lesson = require('../models/Lesson');

// GET /api/progress
const getProgress = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('completedLessons', 'title level order estimatedMinutes');
    const results = await Result.find({ userId: req.user._id })
      .populate('lessonId', 'title level totalPoints')
      .sort({ completedAt: -1 });

    const totalLessonsAvailable = await Lesson.countDocuments({ isPublished: true });
    const completedCount = user.completedLessons.length;
    const overallProgress = totalLessonsAvailable > 0
      ? Math.round((completedCount / totalLessonsAvailable) * 100)
      : 0;

    // Progress by level
    const levels = ['A1', 'A2', 'B1', 'B2', 'C1'];
    const levelProgress = await Promise.all(
      levels.map(async (level) => {
        const total = await Lesson.countDocuments({ level, isPublished: true });
        const completed = user.completedLessons.filter(
          (l) => l.level === level
        ).length;
        return { level, total, completed, percentage: total > 0 ? Math.round((completed / total) * 100) : 0 };
      })
    );

    res.json({
      user: { points: user.points, level: user.level, streak: user.streak, badges: user.badges },
      overallProgress,
      completedCount,
      totalLessonsAvailable,
      levelProgress,
      recentResults: results.slice(0, 10),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/progress/lesson/:lessonId
const getLessonProgress = async (req, res) => {
  try {
    const result = await Result.findOne({
      userId: req.user._id,
      lessonId: req.params.lessonId,
    });
    res.json(result || null);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getProgress, getLessonProgress };

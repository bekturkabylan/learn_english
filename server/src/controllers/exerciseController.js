const Exercise = require('../models/Exercise');
const Result = require('../models/Result');
const User = require('../models/User');
const Lesson = require('../models/Lesson');

// GET /api/exercises/lesson/:lessonId
const getExercisesByLesson = async (req, res) => {
  try {
    const exercises = await Exercise.find({ lessonId: req.params.lessonId }).sort({ order: 1 });
    res.json(exercises);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/exercises/submit
const submitAnswers = async (req, res) => {
  try {
    const { lessonId, answers, timeSpentSeconds } = req.body;
    // answers: [{ exerciseId, userAnswer }]

    const exercises = await Exercise.find({ lessonId });
    if (!exercises.length) return res.status(404).json({ message: 'No exercises found' });

    let totalPoints = 0;
    let earnedPoints = 0;
    const processedAnswers = answers.map((ans) => {
      const exercise = exercises.find((e) => e._id.toString() === ans.exerciseId);
      if (!exercise) return { ...ans, isCorrect: false, pointsEarned: 0 };

      const isCorrect =
        ans.userAnswer.trim().toLowerCase() === exercise.answer.trim().toLowerCase();
      const pointsEarned = isCorrect ? exercise.points : 0;
      totalPoints += exercise.points;
      earnedPoints += pointsEarned;

      return {
        exerciseId: exercise._id,
        userAnswer: ans.userAnswer,
        isCorrect,
        pointsEarned,
      };
    });

    const score = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;

    // Save or update result
    const result = await Result.findOneAndUpdate(
      { userId: req.user._id, lessonId },
      { score, pointsEarned: earnedPoints, answers: processedAnswers, timeSpentSeconds, completedAt: new Date() },
      { upsert: true, new: true }
    );

    // Update user points and completedLessons
    const user = await User.findById(req.user._id);
    user.points += earnedPoints;

    if (!user.completedLessons.includes(lessonId)) {
      user.completedLessons.push(lessonId);
    }

    // Check & award badges
    const badges = checkBadges(user);
    badges.forEach((badge) => {
      if (!user.badges.find((b) => b.id === badge.id)) {
        user.badges.push(badge);
      }
    });

    // Update user level based on points
    user.level = getLevel(user.points);
    await user.save();

    res.json({ result, score, earnedPoints, badges: user.badges });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

function getLevel(points) {
  if (points >= 5000) return 'C1';
  if (points >= 2500) return 'B2';
  if (points >= 1000) return 'B1';
  if (points >= 400) return 'A2';
  return 'A1';
}

function checkBadges(user) {
  const badges = [];
  const allBadges = [
    { id: 'first_lesson', name: 'First Steps', description: 'Complete your first lesson', icon: '🎯', condition: (u) => u.completedLessons.length >= 1 },
    { id: 'five_lessons', name: 'On a Roll', description: 'Complete 5 lessons', icon: '🔥', condition: (u) => u.completedLessons.length >= 5 },
    { id: 'ten_lessons', name: 'Dedicated Learner', description: 'Complete 10 lessons', icon: '📚', condition: (u) => u.completedLessons.length >= 10 },
    { id: 'streak_3', name: '3-Day Streak', description: 'Log in 3 days in a row', icon: '⚡', condition: (u) => u.streak >= 3 },
    { id: 'streak_7', name: 'Week Warrior', description: 'Log in 7 days in a row', icon: '🏆', condition: (u) => u.streak >= 7 },
    { id: 'points_100', name: 'Point Collector', description: 'Earn 100 points', icon: '💎', condition: (u) => u.points >= 100 },
    { id: 'points_500', name: 'High Scorer', description: 'Earn 500 points', icon: '🌟', condition: (u) => u.points >= 500 },
    { id: 'level_a2', name: 'A2 Achiever', description: 'Reach A2 level', icon: '📈', condition: (u) => ['A2','B1','B2','C1'].includes(u.level) },
    { id: 'level_b1', name: 'B1 Graduate', description: 'Reach B1 level', icon: '🎓', condition: (u) => ['B1','B2','C1'].includes(u.level) },
  ];

  allBadges.forEach((badge) => {
    if (badge.condition(user) && !user.badges.find((b) => b.id === badge.id)) {
      badges.push({ id: badge.id, name: badge.name, description: badge.description, icon: badge.icon });
    }
  });

  return badges;
}

module.exports = { getExercisesByLesson, submitAnswers };

const User = require('../models/User');
const Result = require('../models/Result');

// GET /api/users/me
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('completedLessons', 'title level');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/users/me
const updateProfile = async (req, res) => {
  try {
    const { username, bio, avatar } = req.body;
    const updates = {};
    if (username) updates.username = username;
    if (bio !== undefined) updates.bio = bio;
    if (avatar !== undefined) updates.avatar = avatar;

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    }).select('-password');

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/users/leaderboard
const getLeaderboard = async (req, res) => {
  try {
    const users = await User.find()
      .select('username points level badges avatar streak')
      .sort({ points: -1 })
      .limit(20);
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/users/stats
const getStats = async (req, res) => {
  try {
    const results = await Result.find({ userId: req.user._id }).populate('lessonId', 'title level');
    const totalLessons = req.user.completedLessons.length;
    const avgScore =
      results.length > 0
        ? Math.round(results.reduce((acc, r) => acc + r.score, 0) / results.length)
        : 0;
    const totalPoints = req.user.points;
    const streak = req.user.streak;

    res.json({ totalLessons, avgScore, totalPoints, streak, results });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getProfile, updateProfile, getLeaderboard, getStats };

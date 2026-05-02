const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, getLeaderboard, getStats } = require('../controllers/userController');
const { auth } = require('../middleware/auth');

router.get('/me', auth, getProfile);
router.put('/me', auth, updateProfile);
router.get('/leaderboard', auth, getLeaderboard);
router.get('/stats', auth, getStats);

module.exports = router;

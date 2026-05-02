const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const { auth } = require('../middleware/auth');

// GET /api/chat/messages/:room
router.get('/messages/:room', auth, async (req, res) => {
  try {
    const messages = await Message.find({ room: req.params.room })
      .sort({ createdAt: 1 })
      .limit(100);
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/chat/rooms
router.get('/rooms', auth, async (req, res) => {
  const rooms = [
    { id: 'general', name: 'General', description: 'Open chat for everyone', icon: '💬' },
    { id: 'a1-a2', name: 'Beginner (A1-A2)', description: 'For beginner learners', icon: '🌱' },
    { id: 'b1-b2', name: 'Intermediate (B1-B2)', description: 'For intermediate learners', icon: '📗' },
    { id: 'c1', name: 'Advanced (C1)', description: 'For advanced learners', icon: '🏆' },
    { id: 'practice', name: 'Practice', description: 'Practice your English here', icon: '✏️' },
  ];
  res.json(rooms);
});

module.exports = router;

const Message = require('../models/Message');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const onlineUsers = new Map();

const initSocket = (io) => {
  // Authenticate socket connection via JWT
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) return next(new Error('Authentication error'));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId).select('username level avatar');
      if (!user) return next(new Error('User not found'));
      socket.user = user;
      next();
    } catch (err) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`🔌 ${socket.user.username} connected`);
    onlineUsers.set(socket.user._id.toString(), {
      username: socket.user.username,
      level: socket.user.level,
      socketId: socket.id,
    });

    // Broadcast online users count
    io.emit('online_count', onlineUsers.size);

    // Join room
    socket.on('join_room', (room) => {
      socket.join(room);
      socket.currentRoom = room;

      // Notify room
      socket.to(room).emit('system_message', {
        content: `${socket.user.username} joined the room`,
        room,
        type: 'system',
        createdAt: new Date(),
      });

      console.log(`${socket.user.username} joined room: ${room}`);
    });

    // Leave room
    socket.on('leave_room', (room) => {
      socket.leave(room);
      socket.to(room).emit('system_message', {
        content: `${socket.user.username} left the room`,
        room,
        type: 'system',
        createdAt: new Date(),
      });
    });

    // Send message
    socket.on('send_message', async ({ room, content }) => {
      if (!content || !content.trim()) return;
      if (content.length > 1000) return;

      try {
        const message = await Message.create({
          senderId: socket.user._id,
          senderUsername: socket.user.username,
          room,
          content: content.trim(),
        });

        io.to(room).emit('receive_message', {
          _id: message._id,
          senderId: socket.user._id,
          senderUsername: socket.user.username,
          room,
          content: message.content,
          createdAt: message.createdAt,
        });
      } catch (err) {
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Typing indicator
    socket.on('typing', ({ room, isTyping }) => {
      socket.to(room).emit('user_typing', {
        username: socket.user.username,
        isTyping,
      });
    });

    // Disconnect
    socket.on('disconnect', () => {
      console.log(`🔌 ${socket.user.username} disconnected`);
      onlineUsers.delete(socket.user._id.toString());
      io.emit('online_count', onlineUsers.size);

      if (socket.currentRoom) {
        socket.to(socket.currentRoom).emit('system_message', {
          content: `${socket.user.username} left the room`,
          room: socket.currentRoom,
          type: 'system',
          createdAt: new Date(),
        });
      }
    });
  });
};

module.exports = { initSocket };

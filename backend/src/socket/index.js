import { Server } from 'socket.io';
import { config } from '../config/index.js';
import { verifyToken } from '../utils/jwt.js';
import { logger } from '../utils/logger.js';
import Message from '../models/Message.js';
import Activity from '../models/Activity.js';
import { isDatabaseConnected } from '../utils/dbState.js';

const onlineUsers = new Map();
const inMemoryMessages = [];

function createInMemoryMessage({ userId, username, content, room }) {
  const message = {
    _id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    userId,
    username,
    content,
    room,
    createdAt: new Date().toISOString(),
  };
  inMemoryMessages.push(message);
  if (inMemoryMessages.length > 200) inMemoryMessages.shift();
  return message;
}

export function setupSocketIO(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: config.clientUrl,
      credentials: true,
    },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth.token || socket.handshake.query.token;
    if (!token) {
      return next(new Error('Authentication required'));
    }
    try {
      const decoded = verifyToken(token);
      socket.userId = decoded.id;
      socket.username = decoded.username;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    logger.debug(`Socket connected: ${socket.username}`);

    onlineUsers.set(socket.userId, {
      id: socket.userId,
      username: socket.username,
      socketId: socket.id,
      status: 'online',
    });

    io.emit('presence:update', Array.from(onlineUsers.values()));

    socket.join('general');

    socket.on('chat:message', async (data) => {
      try {
        const room = data.room || 'general';
        const message = isDatabaseConnected()
          ? await Message.create({
              userId: socket.userId,
              username: socket.username,
              content: data.content,
              room,
            })
          : createInMemoryMessage({
              userId: socket.userId,
              username: socket.username,
              content: data.content,
              room,
            });

        io.to(room).emit('chat:message', {
          id: message._id,
          userId: socket.userId,
          username: socket.username,
          content: message.content,
          createdAt: message.createdAt,
        });
      } catch (error) {
        logger.error('Chat message error:', error.message);
      }
    });

    socket.on('activity:emit', async (data) => {
      try {
        const activity = isDatabaseConnected()
          ? await Activity.create({
              userId: socket.userId,
              type: data.type,
              title: data.title,
              detail: data.detail,
            })
          : {
              _id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
              userId: socket.userId,
              type: data.type,
              title: data.title,
              detail: data.detail,
              createdAt: new Date().toISOString(),
            };

        io.emit('activity:new', {
          id: activity._id,
          userId: socket.userId,
          username: socket.username,
          type: activity.type,
          title: activity.title,
          detail: activity.detail,
          createdAt: activity.createdAt,
        });
      } catch (error) {
        logger.error('Activity emit error:', error.message);
      }
    });

    socket.on('presence:status', (status) => {
      const user = onlineUsers.get(socket.userId);
      if (user) {
        user.status = status;
        io.emit('presence:update', Array.from(onlineUsers.values()));
      }
    });

    socket.on('disconnect', () => {
      onlineUsers.delete(socket.userId);
      io.emit('presence:update', Array.from(onlineUsers.values()));
      logger.debug(`Socket disconnected: ${socket.username}`);
    });
  });

  return io;
}

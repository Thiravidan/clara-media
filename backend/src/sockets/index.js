import { verifyAccessToken } from '../utils/jwt.js';
import { logger } from '../utils/logger.js';

const onlineUsers = new Map(); // userId -> Set<socketId>

export const initSockets = (io) => {
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Auth required'));
      const decoded = verifyAccessToken(token);
      socket.userId = decoded.sub;
      socket.username = decoded.username;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const { userId } = socket;
    if (!onlineUsers.has(userId)) onlineUsers.set(userId, new Set());
    onlineUsers.get(userId).add(socket.id);
    socket.join(`user:${userId}`);
    io.emit('presence:update', { userId, online: true });

    logger.info(`socket connect ${socket.username} (${socket.id})`);

    socket.on('chat:typing', ({ to }) => {
      io.to(`user:${to}`).emit('chat:typing', { from: userId });
    });

    socket.on('chat:send', ({ to, message, id }) => {
      io.to(`user:${to}`).emit('chat:new', { from: userId, message, id, at: Date.now() });
    });

    socket.on('chat:read', ({ from }) => {
      io.to(`user:${from}`).emit('chat:read', { by: userId });
    });

    socket.on('disconnect', () => {
      const set = onlineUsers.get(userId);
      set?.delete(socket.id);
      if (!set?.size) {
        onlineUsers.delete(userId);
        io.emit('presence:update', { userId, online: false });
      }
    });
  });
};

export const emitNotification = (io, userId, payload) => {
  io.to(`user:${userId}`).emit('notification:new', payload);
};

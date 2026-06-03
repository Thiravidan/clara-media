import type { Server as SocketServer } from 'socket.io';
import { verifyAccessToken } from '../utils/jwt';
import { logger } from '../utils/logger';

const onlineUsers = new Map<string, Set<string>>();

export const initSockets = (io: SocketServer): void => {
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token as string | undefined;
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
    onlineUsers.get(userId)!.add(socket.id);
    socket.join(`user:${userId}`);
    io.emit('presence:update', { userId, online: true });

    logger.info(`socket connect ${socket.username} (${socket.id})`);

    socket.on('chat:typing', ({ to }: { to: string }) => {
      io.to(`user:${to}`).emit('chat:typing', { from: userId });
    });

    socket.on('chat:send', ({ to, message, id }: { to: string; message: string; id: string }) => {
      io.to(`user:${to}`).emit('chat:new', { from: userId, message, id, at: Date.now() });
    });

    socket.on('chat:read', ({ from }: { from: string }) => {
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

export const emitNotification = (io: SocketServer, userId: string, payload: unknown): void => {
  io.to(`user:${userId}`).emit('notification:new', payload);
};

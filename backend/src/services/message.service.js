import prisma from '../config/prisma.js';

export const messageService = {
  send: ({ senderId, receiverId, message }) =>
    prisma.message.create({ data: { senderId, receiverId, message } }),

  conversation: (userA, userB) =>
    prisma.message.findMany({
      where: {
        OR: [
          { senderId: userA, receiverId: userB },
          { senderId: userB, receiverId: userA },
        ],
      },
      orderBy: { createdAt: 'asc' },
    }),

  inbox: (userId) =>
    prisma.message.findMany({
      where: { OR: [{ senderId: userId }, { receiverId: userId }] },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        sender:   { select: { id: true, fullName: true, username: true, profileImage: true } },
        receiver: { select: { id: true, fullName: true, username: true, profileImage: true } },
      },
    }),

  markRead: (userId, otherId) =>
    prisma.message.updateMany({
      where: { senderId: otherId, receiverId: userId, isRead: false },
      data: { isRead: true },
    }),
};

export const notificationService = {
  list: (userId) =>
    prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    }),
  markAllRead: (userId) =>
    prisma.notification.updateMany({ where: { userId, isRead: false }, data: { isRead: true } }),
};

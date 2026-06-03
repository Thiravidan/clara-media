import prisma from '../config/prisma';

export const messageService = {
  send: ({ senderId, receiverId, message }: { senderId: string; receiverId: string; message: string }) =>
    prisma.message.create({ data: { senderId, receiverId, message } }),

  conversation: (userA: string, userB: string) =>
    prisma.message.findMany({
      where: {
        OR: [
          { senderId: userA, receiverId: userB },
          { senderId: userB, receiverId: userA },
        ],
      },
      orderBy: { createdAt: 'asc' },
    }),

  inbox: (userId: string) =>
    prisma.message.findMany({
      where: { OR: [{ senderId: userId }, { receiverId: userId }] },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        sender:   { select: { id: true, fullName: true, username: true, profileImage: true } },
        receiver: { select: { id: true, fullName: true, username: true, profileImage: true } },
      },
    }),

  markRead: (userId: string, otherId: string) =>
    prisma.message.updateMany({
      where: { senderId: otherId, receiverId: userId, isRead: false },
      data: { isRead: true },
    }),
};

export const notificationService = {
  list: (userId: string) =>
    prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    }),
  markAllRead: (userId: string) =>
    prisma.notification.updateMany({ where: { userId, isRead: false }, data: { isRead: true } }),
};

import prisma from '../config/prisma';

const postInclude = {
  user: { select: { id: true, username: true, fullName: true, profileImage: true, headline: true } },
};

export const postRepo = {
  create: (data: Parameters<typeof prisma.post.create>[0]['data']) => prisma.post.create({ data, include: postInclude }),
  findById: (id: string) => prisma.post.findUnique({ where: { id }, include: postInclude }),
  update: (id: string, data: Parameters<typeof prisma.post.update>[0]['data']) => prisma.post.update({ where: { id }, data, include: postInclude }),
  remove: (id: string) => prisma.post.delete({ where: { id } }),
  feed: ({ cursor, take = 10, userIds = null }: { cursor?: string; take?: number; userIds?: string[] | null }) =>
    prisma.post.findMany({
      where: userIds ? { userId: { in: userIds } } : undefined,
      include: postInclude,
      orderBy: { createdAt: 'desc' },
      take,
      ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
    }),
  trending: (take = 10) =>
    prisma.post.findMany({
      include: postInclude,
      orderBy: [{ likesCount: 'desc' }, { createdAt: 'desc' }],
      take,
    }),
  byUser: (userId: string, take = 20) =>
    prisma.post.findMany({
      where: { userId },
      include: postInclude,
      orderBy: { createdAt: 'desc' },
      take,
    }),
  search: (q: string, take = 20) =>
    prisma.post.findMany({
      where: { content: { contains: q, mode: 'insensitive' } },
      include: postInclude,
      orderBy: { createdAt: 'desc' },
      take,
    }),
};

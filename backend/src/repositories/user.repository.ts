import prisma from '../config/prisma';

export const userRepo = {
  findByEmail: (email: string) => prisma.user.findUnique({ where: { email } }),
  findByUsername: (username: string) => prisma.user.findUnique({ where: { username } }),
  findById: (id: string) => prisma.user.findUnique({ where: { id } }),
  create: (data: Parameters<typeof prisma.user.create>[0]['data']) => prisma.user.create({ data }),
  update: (id: string, data: Parameters<typeof prisma.user.update>[0]['data']) => prisma.user.update({ where: { id }, data }),
  search: (q: string, take = 20) =>
    prisma.user.findMany({
      where: {
        OR: [
          { username: { contains: q, mode: 'insensitive' } },
          { fullName: { contains: q, mode: 'insensitive' } },
        ],
      },
      take,
      select: { id: true, username: true, fullName: true, headline: true, profileImage: true },
    }),
  publicProfile: (id: string) =>
    prisma.user.findUnique({
      where: { id },
      select: {
        id: true, username: true, fullName: true, bio: true, headline: true,
        profileImage: true, coverImage: true, location: true, website: true,
        github: true, linkedin: true, createdAt: true,
        _count: { select: { posts: true, followers: true, following: true } },
      },
    }),
};

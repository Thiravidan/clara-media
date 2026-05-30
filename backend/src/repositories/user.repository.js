import prisma from '../config/prisma.js';

export const userRepo = {
  findByEmail: (email) => prisma.user.findUnique({ where: { email } }),
  findByUsername: (username) => prisma.user.findUnique({ where: { username } }),
  findById: (id) => prisma.user.findUnique({ where: { id } }),
  create: (data) => prisma.user.create({ data }),
  update: (id, data) => prisma.user.update({ where: { id }, data }),
  search: (q, take = 20) =>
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
  publicProfile: (id) =>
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

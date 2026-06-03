import prisma from '../config/prisma';
import { ApiError } from '../utils/apiError';

export const socialService = {
  async toggleLike(userId: string, postId: string) {
    const existing = await prisma.like.findUnique({
      where: { userId_postId: { userId, postId } },
    });
    if (existing) {
      await prisma.$transaction([
        prisma.like.delete({ where: { id: existing.id } }),
        prisma.post.update({ where: { id: postId }, data: { likesCount: { decrement: 1 } } }),
      ]);
      return { liked: false };
    }
    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) throw new ApiError(404, 'Post not found');
    await prisma.$transaction([
      prisma.like.create({ data: { userId, postId } }),
      prisma.post.update({ where: { id: postId }, data: { likesCount: { increment: 1 } } }),
    ]);
    if (post.userId !== userId) {
      await prisma.notification.create({
        data: { userId: post.userId, type: 'LIKE', referenceId: postId },
      });
    }
    return { liked: true };
  },

  async addComment(userId: string, { postId, content }: { postId: string; content: string }) {
    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) throw new ApiError(404, 'Post not found');
    const [comment] = await prisma.$transaction([
      prisma.comment.create({
        data: { userId, postId, content },
        include: { user: { select: { id: true, username: true, fullName: true, profileImage: true } } },
      }),
      prisma.post.update({ where: { id: postId }, data: { commentsCount: { increment: 1 } } }),
    ]);
    if (post.userId !== userId) {
      await prisma.notification.create({
        data: { userId: post.userId, type: 'COMMENT', referenceId: postId },
      });
    }
    return comment;
  },

  async deleteComment(userId: string, commentId: string) {
    const c = await prisma.comment.findUnique({ where: { id: commentId } });
    if (!c) throw new ApiError(404, 'Comment not found');
    if (c.userId !== userId) throw new ApiError(403, 'Not your comment');
    await prisma.$transaction([
      prisma.comment.delete({ where: { id: commentId } }),
      prisma.post.update({ where: { id: c.postId }, data: { commentsCount: { decrement: 1 } } }),
    ]);
  },

  listComments: (postId: string) =>
    prisma.comment.findMany({
      where: { postId },
      include: { user: { select: { id: true, username: true, fullName: true, profileImage: true } } },
      orderBy: { createdAt: 'asc' },
    }),

  async toggleFollow(followerId: string, followingId: string) {
    if (followerId === followingId) throw new ApiError(400, "Can't follow yourself");
    const existing = await prisma.follower.findUnique({
      where: { followerId_followingId: { followerId, followingId } },
    });
    if (existing) {
      await prisma.follower.delete({ where: { id: existing.id } });
      return { following: false };
    }
    await prisma.follower.create({ data: { followerId, followingId } });
    await prisma.notification.create({
      data: { userId: followingId, type: 'FOLLOW', referenceId: followerId },
    });
    return { following: true };
  },

  followers: (userId: string) =>
    prisma.follower.findMany({
      where: { followingId: userId },
      include: { follower: { select: { id: true, username: true, fullName: true, profileImage: true, headline: true } } },
    }),

  following: (userId: string) =>
    prisma.follower.findMany({
      where: { followerId: userId },
      include: { following: { select: { id: true, username: true, fullName: true, profileImage: true, headline: true } } },
    }),
};

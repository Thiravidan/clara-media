import prisma from '../config/prisma';
import { postRepo } from '../repositories/post.repository';
import { ApiError } from '../utils/apiError';

export const postService = {
  create: (userId: string, data: { content: string; imageUrl?: string }) => postRepo.create({ ...data, userId }),

  async update(userId: string, id: string, data: Record<string, unknown>) {
    const post = await postRepo.findById(id);
    if (!post) throw new ApiError(404, 'Post not found');
    if (post.userId !== userId) throw new ApiError(403, 'Not your post');
    return postRepo.update(id, data);
  },

  async remove(userId: string, id: string) {
    const post = await postRepo.findById(id);
    if (!post) throw new ApiError(404, 'Post not found');
    if (post.userId !== userId) throw new ApiError(403, 'Not your post');
    await postRepo.remove(id);
  },

  async feed({ cursor, take, userId }: { cursor?: string; take?: number; userId?: string }) {
    if (!userId) return postRepo.feed({ cursor, take });
    const following = await prisma.follower.findMany({
      where: { followerId: userId },
      select: { followingId: true },
    });
    const ids = following.map((f) => f.followingId).concat(userId);
    return postRepo.feed({ cursor, take, userIds: ids });
  },

  trending: () => postRepo.trending(),
  byUser: (userId: string) => postRepo.byUser(userId),
  search: (q: string) => postRepo.search(q),
};

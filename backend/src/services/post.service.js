import prisma from '../config/prisma.js';
import { postRepo } from '../repositories/post.repository.js';
import { ApiError } from '../utils/apiError.js';

export const postService = {
  create: (userId, data) => postRepo.create({ ...data, userId }),

  async update(userId, id, data) {
    const post = await postRepo.findById(id);
    if (!post) throw new ApiError(404, 'Post not found');
    if (post.userId !== userId) throw new ApiError(403, 'Not your post');
    return postRepo.update(id, data);
  },

  async remove(userId, id) {
    const post = await postRepo.findById(id);
    if (!post) throw new ApiError(404, 'Post not found');
    if (post.userId !== userId) throw new ApiError(403, 'Not your post');
    await postRepo.remove(id);
  },

  async feed({ cursor, take, userId }) {
    if (!userId) return postRepo.feed({ cursor, take });
    const following = await prisma.follower.findMany({
      where: { followerId: userId },
      select: { followingId: true },
    });
    const ids = following.map((f) => f.followingId).concat(userId);
    return postRepo.feed({ cursor, take, userIds: ids });
  },

  trending: () => postRepo.trending(),
  byUser: (userId) => postRepo.byUser(userId),
  search: (q) => postRepo.search(q),
};

import { z } from 'zod';

export const postSchema = z.object({
  content: z.string().min(1).max(2000),
  imageUrl: z.string().url().optional().nullable(),
});

export const commentSchema = z.object({
  postId: z.string().uuid(),
  content: z.string().min(1).max(500),
});

export const likeSchema = z.object({ postId: z.string().uuid() });

export const followSchema = z.object({ userId: z.string().uuid() });

export const messageSchema = z.object({
  receiverId: z.string().uuid(),
  message: z.string().min(1).max(2000),
});

export const updateUserSchema = z.object({
  fullName: z.string().min(2).max(60).optional(),
  bio: z.string().max(300).optional(),
  headline: z.string().max(120).optional(),
  location: z.string().max(80).optional(),
  website: z.string().url().optional().or(z.literal('')),
  github: z.string().max(80).optional(),
  linkedin: z.string().max(80).optional(),
  profileImage: z.string().url().optional(),
  coverImage: z.string().url().optional(),
});

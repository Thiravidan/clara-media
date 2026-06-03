import { asyncHandler } from '../utils/apiError';
import { postService } from '../services/post.service';

export const list = asyncHandler(async (req, res) => {
  const cursor = req.query.cursor?.toString();
  const take = Math.min(parseInt((req.query.take as string) || '10', 10), 30);
  const posts = await postService.feed({ cursor, take, userId: req.user?.id });
  res.json({ success: true, posts, nextCursor: posts.length === take ? posts[posts.length - 1].id : null });
});

export const trending = asyncHandler(async (_req, res) => {
  const posts = await postService.trending();
  res.json({ success: true, posts });
});

export const byUser = asyncHandler(async (req, res) => {
  const posts = await postService.byUser(req.params.userId.toString());
  res.json({ success: true, posts });
});

export const create = asyncHandler(async (req, res) => {
  const post = await postService.create(req.user!.id, req.body);
  res.status(201).json({ success: true, post });
});

export const update = asyncHandler(async (req, res) => {
  const post = await postService.update(req.user!.id, req.params.id.toString(), req.body);
  res.json({ success: true, post });
});

export const remove = asyncHandler(async (req, res) => {
  await postService.remove(req.user!.id, req.params.id.toString());
  res.json({ success: true });
});

export const search = asyncHandler(async (req, res) => {
  const q = (req.query.q || '').toString().trim();
  const posts = q ? await postService.search(q) : [];
  res.json({ success: true, posts });
});

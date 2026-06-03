import { asyncHandler } from '../utils/apiError';
import { socialService } from '../services/social.service';

export const toggleLike = asyncHandler(async (req, res) => {
  const result = await socialService.toggleLike(req.user!.id, req.body.postId);
  res.json({ success: true, ...result });
});

export const addComment = asyncHandler(async (req, res) => {
  const comment = await socialService.addComment(req.user!.id, req.body);
  res.status(201).json({ success: true, comment });
});

export const deleteComment = asyncHandler(async (req, res) => {
  await socialService.deleteComment(req.user!.id, req.params.id.toString());
  res.json({ success: true });
});

export const listComments = asyncHandler(async (req, res) => {
  const comments = await socialService.listComments(req.params.postId.toString());
  res.json({ success: true, comments });
});

export const toggleFollow = asyncHandler(async (req, res) => {
  const result = await socialService.toggleFollow(req.user!.id, req.body.userId);
  res.json({ success: true, ...result });
});

export const followers = asyncHandler(async (req, res) => {
  const data = await socialService.followers(req.params.userId.toString());
  res.json({ success: true, followers: data.map((d) => d.follower) });
});

export const following = asyncHandler(async (req, res) => {
  const data = await socialService.following(req.params.userId.toString());
  res.json({ success: true, following: data.map((d) => d.following) });
});

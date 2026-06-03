import { asyncHandler, ApiError } from '../utils/apiError';
import { userRepo } from '../repositories/user.repository';

export const me = asyncHandler(async (req, res) => {
  const user = await userRepo.publicProfile(req.user!.id);
  res.json({ success: true, user });
});

export const list = asyncHandler(async (req, res) => {
  const q = (req.query.q || '').toString().trim();
  const users = q ? await userRepo.search(q) : [];
  res.json({ success: true, users });
});

export const getOne = asyncHandler(async (req, res) => {
  const user = await userRepo.publicProfile(req.params.id.toString());
  if (!user) throw new ApiError(404, 'User not found');
  res.json({ success: true, user });
});

export const update = asyncHandler(async (req, res) => {
  if (req.params.id !== req.user!.id) throw new ApiError(403, 'Forbidden');
  const user = await userRepo.update(req.user!.id, req.body);
  res.json({ success: true, user });
});

import { asyncHandler, ApiError } from '../utils/apiError.js';
import path from 'path';

export const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'No file uploaded');
  const url = `${req.protocol}://${req.get('host')}/uploads/${path.basename(req.file.path)}`;
  res.status(201).json({ success: true, url });
});

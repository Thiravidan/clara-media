import { asyncHandler } from '../utils/apiError.js';
import { authService } from '../services/auth.service.js';

const cookieOpts = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

export const register = asyncHandler(async (req, res) => {
  const user = await authService.register(req.body);
  res.status(201).json({ success: true, user });
});

export const login = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.login(req.body);
  res.cookie('refreshToken', refreshToken, cookieOpts);
  res.json({ success: true, user, accessToken });
});

export const logout = asyncHandler(async (req, res) => {
  await authService.logout(req.cookies?.refreshToken);
  res.clearCookie('refreshToken');
  res.json({ success: true });
});

export const refresh = asyncHandler(async (req, res) => {
  const { accessToken } = await authService.refresh(req.cookies?.refreshToken);
  res.json({ success: true, accessToken });
});

export const verify = asyncHandler(async (req, res) => {
  const result = await authService.verify(req.params.token);
  res.json(result);
});

export const forgot = asyncHandler(async (req, res) => {
  await authService.forgot(req.body.email);
  res.json({ success: true });
});

export const reset = asyncHandler(async (req, res) => {
  await authService.reset(req.body);
  res.json({ success: true });
});

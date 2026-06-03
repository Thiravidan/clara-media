import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import prisma from '../config/prisma';
import { userRepo } from '../repositories/user.repository';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { ApiError } from '../utils/apiError';
import { sendMail } from './mail.service';
import { env } from '../config/env';

const publicUser = (u: { id: string; username: string; fullName: string; email: string; bio: string | null; headline: string | null; profileImage: string | null; coverImage: string | null; isVerified: boolean }) => ({
  id: u.id, username: u.username, fullName: u.fullName, email: u.email,
  bio: u.bio, headline: u.headline, profileImage: u.profileImage,
  coverImage: u.coverImage, isVerified: u.isVerified,
});

export const authService = {
  async register({ username, fullName, email, password }: { username: string; fullName: string; email: string; password: string }) {
    if (await userRepo.findByEmail(email)) throw new ApiError(409, 'Email already in use');
    if (await userRepo.findByUsername(username)) throw new ApiError(409, 'Username already taken');
    const passwordHash = await bcrypt.hash(password, 10);
    const verifyToken = crypto.randomBytes(24).toString('hex');
    const user = await userRepo.create({ username, fullName, email, passwordHash, verifyToken });

    sendMail({
      to: email,
      subject: 'Verify your Clara-media account',
      html: `<p>Hi ${fullName},</p>
             <p>Use this token to verify your account:</p>
             <p><b>${verifyToken}</b></p>`,
    }).catch(() => {});

    return publicUser(user);
  },

  async login({ email, password }: { email: string; password: string }) {
    const user = await userRepo.findByEmail(email);
    if (!user) throw new ApiError(401, 'Invalid credentials');
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw new ApiError(401, 'Invalid credentials');

    const payload = { sub: user.id, username: user.username };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    return { user: publicUser(user), accessToken, refreshToken };
  },

  async logout(refreshToken: string | undefined) {
    if (!refreshToken) return;
    await prisma.refreshToken.deleteMany({ where: { token: refreshToken } }).catch(() => {});
  },

  async refresh(refreshToken: string | undefined) {
    if (!refreshToken) throw new ApiError(401, 'Missing refresh token');
    const stored = await prisma.refreshToken.findUnique({ where: { token: refreshToken } });
    if (!stored) throw new ApiError(401, 'Invalid refresh token');
    let decoded;
    try { decoded = verifyRefreshToken(refreshToken); }
    catch { throw new ApiError(401, 'Invalid refresh token'); }
    const payload = { sub: decoded.sub, username: decoded.username };
    return { accessToken: signAccessToken(payload) };
  },

  async verify(token: string) {
    const user = await prisma.user.findFirst({ where: { verifyToken: token } });
    if (!user) throw new ApiError(400, 'Invalid verification token');
    await userRepo.update(user.id, { isVerified: true, verifyToken: null });
    return { success: true };
  },

  async forgot(email: string) {
    const user = await userRepo.findByEmail(email);
    if (!user) return { success: true };
    const resetToken = crypto.randomBytes(24).toString('hex');
    await userRepo.update(user.id, {
      resetToken,
      resetTokenExp: new Date(Date.now() + 60 * 60 * 1000),
    });
    sendMail({
      to: email,
      subject: 'Reset your Clara-media password',
      html: `<p>Reset token:</p><p><b>${resetToken}</b></p>
             <p>Use it at ${env.CLIENT_URL}/reset-password</p>`,
    }).catch(() => {});
    return { success: true };
  },

  async reset({ token, password }: { token: string; password: string }) {
    const user = await prisma.user.findFirst({
      where: { resetToken: token, resetTokenExp: { gt: new Date() } },
    });
    if (!user) throw new ApiError(400, 'Invalid or expired reset token');
    const passwordHash = await bcrypt.hash(password, 10);
    await userRepo.update(user.id, { passwordHash, resetToken: null, resetTokenExp: null });
    return { success: true };
  },
};

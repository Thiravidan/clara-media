import type { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt';
import { ApiError } from '../utils/apiError';

export const requireAuth = (req: Request, _res: Response, next: NextFunction): void => {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : req.cookies?.accessToken as string | undefined;
    if (!token) throw new ApiError(401, 'Authentication required');
    const decoded = verifyAccessToken(token);
    req.user = { id: decoded.sub, username: decoded.username };
    next();
  } catch {
    next(new ApiError(401, 'Invalid or expired token'));
  }
};

export const optionalAuth = (req: Request, _res: Response, next: NextFunction): void => {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : req.cookies?.accessToken as string | undefined;
    if (token) {
      const decoded = verifyAccessToken(token);
      req.user = { id: decoded.sub, username: decoded.username };
    }
  } catch { /* ignore */ }
  next();
};

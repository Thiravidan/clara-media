import { verifyAccessToken } from '../utils/jwt.js';
import { ApiError } from '../utils/apiError.js';

export const requireAuth = (req, _res, next) => {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : req.cookies?.accessToken;
    if (!token) throw new ApiError(401, 'Authentication required');
    const decoded = verifyAccessToken(token);
    req.user = { id: decoded.sub, username: decoded.username };
    next();
  } catch (err) {
    next(new ApiError(401, 'Invalid or expired token'));
  }
};

export const optionalAuth = (req, _res, next) => {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : req.cookies?.accessToken;
    if (token) {
      const decoded = verifyAccessToken(token);
      req.user = { id: decoded.sub, username: decoded.username };
    }
  } catch { /* ignore */ }
  next();
};

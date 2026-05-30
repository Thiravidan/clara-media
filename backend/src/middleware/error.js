import { ApiError } from '../utils/apiError.js';
import { logger } from '../utils/logger.js';

export const notFound = (req, res, next) =>
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  const status = err.statusCode || 500;
  if (status >= 500) logger.error(err);
  res.status(status).json({
    success: false,
    message: err.message || 'Internal Server Error',
    details: err.details || undefined,
  });
};

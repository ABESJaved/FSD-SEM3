import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';

export function notFoundHandler(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let details = err.details;

  // Mongoose invalid ObjectId
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid identifier for field "${err.path}"`;
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    statusCode = 409;
    const fields = Object.keys(err.keyPattern || {});
    if (fields.includes('email')) {
      message = 'An account with this email already exists.';
    } else if (fields.includes('jerseyNumber') && fields.includes('team')) {
      message = 'That jersey number is already assigned to another player on this team.';
    } else {
      message = `Duplicate value for ${fields.join(', ') || 'unique field'}.`;
    }
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
    details = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
  }

  // Multer errors
  if (err.name === 'MulterError') {
    statusCode = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = `File exceeds maximum allowed size of ${env.maxFileSizeMb} MB.`;
    } else {
      message = err.message;
    }
  }

  if (statusCode >= 500 && env.isProd) {
    message = 'An unexpected server error occurred.';
    details = undefined;
  }

  const payload = {
    success: false,
    message,
  };

  if (details !== undefined) {
    payload.details = details;
  }

  if (!env.isProd && statusCode >= 500) {
    console.error('[Server Error]', err);
  }

  res.status(statusCode).json(payload);
}

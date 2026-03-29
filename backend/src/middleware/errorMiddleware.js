import mongoose from 'mongoose';

import { logger } from '../config/logger.js';

const envSafeStack = (error) => {
  if (process.env.NODE_ENV === 'production') {
    return undefined;
  }

  return error.stack;
};

const parseValidationCode = (code) => {
  try {
    return JSON.parse(code);
  } catch {
    return code;
  }
};

export const notFoundHandler = (req, _res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

export const errorHandler = (error, _req, res, next) => {
  void next;

  let statusCode = error.statusCode ?? 500;
  let message = error.message ?? 'Something went wrong';
  let details = undefined;

  if (error instanceof mongoose.Error.ValidationError) {
    statusCode = 422;
    message = 'Database validation failed';
    details = Object.values(error.errors).map((item) => item.message);
  }

  if (error.code === 11000) {
    statusCode = 409;
    message = 'Duplicate record detected';
    details = error.keyValue;
  }

  if (error.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token';
  }

  if (error.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Authentication token expired';
  }

  if (statusCode === 422 && typeof error.code === 'string') {
    details = parseValidationCode(error.code);
  }

  logger.error(message, {
    stack: envSafeStack(error),
    details,
  });

  res.status(statusCode).json({
    success: false,
    message,
    details,
  });
};

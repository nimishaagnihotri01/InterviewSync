import jwt from 'jsonwebtoken';

import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const extractToken = (req) => {
  const authHeader = req.headers.authorization ?? '';

  if (authHeader.startsWith('Bearer ')) {
    return authHeader.split(' ')[1];
  }

  return null;
};

const resolveUserFromToken = async (token) => {
  const decoded = jwt.verify(token, env.jwtSecret);
  return User.findById(decoded.sub).select('-password -refreshTokenHash');
};

export const protect = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);

  if (!token) {
    throw new AppError('Authentication required', 401, 'AUTH_REQUIRED');
  }

  const user = await resolveUserFromToken(token);

  if (!user) {
    throw new AppError('User no longer exists', 401, 'INVALID_USER');
  }

  req.user = user;
  next();
});

export const optionalProtect = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);

  if (!token) {
    return next();
  }

  const user = await resolveUserFromToken(token);

  if (user) {
    req.user = user;
  }

  return next();
});

import crypto from 'crypto';

import jwt from 'jsonwebtoken';

import { env } from '../config/env.js';

export const signAccessToken = (user) =>
  jwt.sign({}, env.jwtSecret, {
    subject: user._id.toString(),
    expiresIn: env.jwtExpiresIn,
  });

export const signRefreshToken = (user) =>
  jwt.sign({}, env.refreshTokenSecret, {
    subject: user._id.toString(),
    expiresIn: env.refreshTokenExpiresIn,
  });

export const hashToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex');

export const issueAuthTokens = async (user) => {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  user.refreshTokenHash = hashToken(refreshToken);
  await user.save({ validateBeforeSave: false });

  return { accessToken, refreshToken };
};

export const sanitizeUser = (userDocument) => {
  const user = userDocument.toObject ? userDocument.toObject() : { ...userDocument };
  delete user.password;
  delete user.refreshTokenHash;
  return user;
};

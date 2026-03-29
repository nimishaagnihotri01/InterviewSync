import jwt from 'jsonwebtoken';

import { env } from '../config/env.js';
import { ROLES } from '../constants/roles.js';
import { Company } from '../models/Company.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  hashToken,
  issueAuthTokens,
  sanitizeUser,
} from '../services/tokenService.js';

const toSlug = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const ensureCompany = async (companyName) => {
  if (!companyName) {
    return null;
  }

  const slug = toSlug(companyName);
  return Company.findOneAndUpdate(
    { slug },
    {
      $setOnInsert: {
        name: companyName,
        slug,
      },
    },
    { new: true, upsert: true },
  );
};

const loadAuthUser = (userId, includePassword = false) => {
  const select = includePassword
    ? '+password +refreshTokenHash'
    : '+refreshTokenHash';

  return User.findById(userId).select(select).populate('company');
};

export const register = asyncHandler(async (req, res) => {
  const {
    firstName,
    lastName,
    email,
    password,
    role = ROLES.CANDIDATE,
    companyName,
    title = '',
  } = req.body;

  const existing = await User.findOne({ email }).select('+refreshTokenHash');
  const company =
    role === ROLES.CANDIDATE ? null : await ensureCompany(companyName);

  let user;
  let statusCode = 201;

  if (existing) {
    const canActivateInvite =
      existing.role === ROLES.CANDIDATE && existing.status === 'invited';

    if (!canActivateInvite) {
      throw new AppError('An account with this email already exists', 409);
    }

    existing.firstName = firstName;
    existing.lastName = lastName;
    existing.password = password;
    existing.title = title;
    existing.status = 'active';
    existing.company = company?._id ?? existing.company;
    await existing.save();
    user = existing;
    statusCode = 200;
  } else {
    user = await User.create({
      firstName,
      lastName,
      email,
      password,
      role,
      title,
      company: company?._id ?? null,
      status: 'active',
    });
  }

  if (company && role === ROLES.ADMIN) {
    await Company.updateOne(
      { _id: company._id },
      { $addToSet: { admins: user._id } },
    );
  }

  const authUser = await loadAuthUser(user._id);
  const tokens = await issueAuthTokens(authUser);

  res.status(statusCode).json({
    success: true,
    data: {
      user: sanitizeUser(authUser),
      tokens,
    },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email })
    .select('+password +refreshTokenHash')
    .populate('company');

  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }

  if (user.status === 'suspended') {
    throw new AppError('This account is suspended', 403);
  }

  user.lastSeenAt = new Date();
  const tokens = await issueAuthTokens(user);

  res.json({
    success: true,
    data: {
      user: sanitizeUser(user),
      tokens,
    },
  });
});

export const refreshSession = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  const decoded = jwt.verify(refreshToken, env.refreshTokenSecret);
  const user = await loadAuthUser(decoded.sub);

  if (!user || user.refreshTokenHash !== hashToken(refreshToken)) {
    throw new AppError('Invalid refresh token', 401);
  }

  const tokens = await issueAuthTokens(user);

  res.json({
    success: true,
    data: {
      user: sanitizeUser(user),
      tokens,
    },
  });
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('company');

  res.json({
    success: true,
    data: sanitizeUser(user),
  });
});

export const logout = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+refreshTokenHash');

  if (user) {
    user.refreshTokenHash = '';
    await user.save({ validateBeforeSave: false });
  }

  res.status(204).send();
});

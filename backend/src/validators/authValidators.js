import { body } from 'express-validator';

import { ROLE_VALUES, ROLES } from '../constants/roles.js';

export const registerValidator = [
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long'),
  body('role')
    .optional()
    .isIn(ROLE_VALUES)
    .withMessage('Role must be candidate, interviewer, or admin'),
  body('companyName')
    .if(body('role').custom((role) => role === ROLES.INTERVIEWER || role === ROLES.ADMIN))
    .trim()
    .notEmpty()
    .withMessage('Company name is required for interviewer and admin accounts')
    .isLength({ min: 2 })
    .withMessage('Company name must be at least 2 characters long'),
  body('companyName')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ min: 2 })
    .withMessage('Company name must be at least 2 characters long'),
];

export const loginValidator = [
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

export const refreshTokenValidator = [
  body('refreshToken').notEmpty().withMessage('Refresh token is required'),
];

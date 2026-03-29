import { body } from 'express-validator';

import { LANGUAGE_OPTIONS } from '../constants/interview.js';

export const executeCodeValidator = [
  body('source').trim().notEmpty().withMessage('Source code is required'),
  body('language').isIn(LANGUAGE_OPTIONS).withMessage('Unsupported language'),
  body('stdin').optional().isString(),
];

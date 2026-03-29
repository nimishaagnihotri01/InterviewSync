import { body } from 'express-validator';

import { INTERVIEW_DIFFICULTY, LANGUAGE_OPTIONS } from '../constants/interview.js';

export const generateQuestionsValidator = [
  body('roleTitle').trim().notEmpty().withMessage('Role title is required'),
  body('difficulty')
    .optional()
    .isIn(Object.values(INTERVIEW_DIFFICULTY))
    .withMessage('Difficulty is invalid'),
];

export const hintValidator = [
  body('prompt').trim().notEmpty().withMessage('Prompt is required'),
  body('language').optional().isIn(LANGUAGE_OPTIONS),
  body('code').optional().isString(),
];

export const analyzeCodeValidator = [
  body('prompt').trim().notEmpty().withMessage('Prompt is required'),
  body('language').isIn(LANGUAGE_OPTIONS).withMessage('Unsupported language'),
  body('code').trim().notEmpty().withMessage('Code is required'),
];

export const coachValidator = [
  body('question').trim().notEmpty().withMessage('Question is required'),
  body('prompt').optional().isString(),
  body('code').optional().isString(),
  body('roleTitle').optional().isString(),
  body('language').optional().isIn(LANGUAGE_OPTIONS),
];

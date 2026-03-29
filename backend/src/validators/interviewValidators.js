import { body, param } from 'express-validator';

import { INTERVIEW_DIFFICULTY, INTERVIEW_STATUS, LANGUAGE_OPTIONS } from '../constants/interview.js';

export const createInterviewValidator = [
  body('title').trim().notEmpty().withMessage('Interview title is required'),
  body('roleTitle').trim().notEmpty().withMessage('Role title is required'),
  body('candidateEmail').isEmail().withMessage('Candidate email is required'),
  body('scheduledStartAt').isISO8601().withMessage('Start time must be a valid ISO date'),
  body('durationMinutes')
    .isInt({ min: 15, max: 240 })
    .withMessage('Duration must be between 15 and 240 minutes'),
  body('difficulty')
    .optional()
    .isIn(Object.values(INTERVIEW_DIFFICULTY))
    .withMessage('Invalid interview difficulty'),
  body('languages')
    .optional()
    .isArray({ min: 1 })
    .withMessage('At least one coding language is required'),
  body('languages.*').optional().isIn(LANGUAGE_OPTIONS),
];

export const interviewIdParamValidator = [
  param('id').isMongoId().withMessage('Invalid interview id'),
];

export const roomIdParamValidator = [
  param('roomId').notEmpty().withMessage('Room id is required'),
];

export const updateInterviewStatusValidator = [
  ...interviewIdParamValidator,
  body('status')
    .isIn(Object.values(INTERVIEW_STATUS))
    .withMessage('Invalid interview status'),
];

import { body, param } from 'express-validator';

export const submitEvaluationValidator = [
  body('interviewId').isMongoId().withMessage('Interview id is required'),
  body('candidateId').isMongoId().withMessage('Candidate id is required'),
  body('overallScore')
    .isInt({ min: 0, max: 100 })
    .withMessage('Overall score must be between 0 and 100'),
  body('recommendation')
    .isIn(['strong_yes', 'yes', 'no', 'strong_no'])
    .withMessage('Recommendation is invalid'),
];

export const candidateParamValidator = [
  param('candidateId').isMongoId().withMessage('Invalid candidate id'),
];

import { validationResult } from 'express-validator';

import { AppError } from '../utils/AppError.js';

export const validateRequest = (req, _res, next) => {
  const errors = validationResult(req);

  if (errors.isEmpty()) {
    return next();
  }

  return next(
    new AppError(
      'Validation failed',
      422,
      JSON.stringify(errors.array({ onlyFirstError: true })),
    ),
  );
};

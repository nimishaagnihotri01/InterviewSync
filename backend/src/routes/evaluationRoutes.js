import express from 'express';

import {
  getCandidateEvaluations,
  getInterviewEvaluation,
  submitEvaluation,
} from '../controllers/evaluationController.js';
import { ROLES } from '../constants/roles.js';
import { protect } from '../middleware/authMiddleware.js';
import { restrictTo } from '../middleware/roleMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  candidateParamValidator,
  submitEvaluationValidator,
} from '../validators/evaluationValidators.js';

const router = express.Router();

router.use(protect);
router.post(
  '/',
  restrictTo(ROLES.INTERVIEWER, ROLES.ADMIN),
  submitEvaluationValidator,
  validateRequest,
  submitEvaluation,
);
router.get('/interview/:interviewId', getInterviewEvaluation);
router.get(
  '/candidate/:candidateId',
  candidateParamValidator,
  validateRequest,
  getCandidateEvaluations,
);

export default router;

import express from 'express';

import {
  analyzeCode,
  coachInterview,
  generateHint,
  generateInterviewQuestions,
} from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  analyzeCodeValidator,
  coachValidator,
  generateQuestionsValidator,
  hintValidator,
} from '../validators/aiValidators.js';

const router = express.Router();

router.use(protect);
router.post('/questions', generateQuestionsValidator, validateRequest, generateInterviewQuestions);
router.post('/hint', hintValidator, validateRequest, generateHint);
router.post('/analyze', analyzeCodeValidator, validateRequest, analyzeCode);
router.post('/coach', coachValidator, validateRequest, coachInterview);

export default router;

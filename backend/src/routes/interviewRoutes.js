import express from 'express';

import {
  createInterview,
  getInterviewById,
  getInterviewByInvite,
  getInterviewByRoom,
  getMyInterviews,
  updateInterviewStatus,
} from '../controllers/interviewController.js';
import { ROLES } from '../constants/roles.js';
import { optionalProtect, protect } from '../middleware/authMiddleware.js';
import { restrictTo } from '../middleware/roleMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  createInterviewValidator,
  interviewIdParamValidator,
  roomIdParamValidator,
  updateInterviewStatusValidator,
} from '../validators/interviewValidators.js';

const router = express.Router();

router.get('/invite/:invitationToken', getInterviewByInvite);
router.get(
  '/room/:roomId',
  optionalProtect,
  roomIdParamValidator,
  validateRequest,
  getInterviewByRoom,
);

router.use(protect);
router.get('/', getMyInterviews);
router.post(
  '/',
  restrictTo(ROLES.INTERVIEWER, ROLES.ADMIN),
  createInterviewValidator,
  validateRequest,
  createInterview,
);
router.get('/:id', interviewIdParamValidator, validateRequest, getInterviewById);
router.patch(
  '/:id/status',
  restrictTo(ROLES.INTERVIEWER, ROLES.ADMIN),
  updateInterviewStatusValidator,
  validateRequest,
  updateInterviewStatus,
);

export default router;

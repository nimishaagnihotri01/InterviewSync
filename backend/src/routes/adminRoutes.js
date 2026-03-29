import express from 'express';

import {
  deleteInterview,
  getAnalytics,
  getUsers,
} from '../controllers/adminController.js';
import { ROLES } from '../constants/roles.js';
import { protect } from '../middleware/authMiddleware.js';
import { restrictTo } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(protect, restrictTo(ROLES.ADMIN));
router.get('/analytics', getAnalytics);
router.get('/users', getUsers);
router.delete('/interviews/:id', deleteInterview);

export default router;

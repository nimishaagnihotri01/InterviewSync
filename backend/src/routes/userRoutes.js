import express from 'express';

import {
  getDashboard,
  getProfile,
  updateProfile,
} from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.get('/me', getProfile);
router.patch('/me', updateProfile);
router.get('/me/dashboard', getDashboard);

export default router;

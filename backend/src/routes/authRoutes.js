import express from 'express';
import rateLimit from 'express-rate-limit';

import {
  getCurrentUser,
  login,
  logout,
  refreshSession,
  register,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  loginValidator,
  refreshTokenValidator,
  registerValidator,
} from '../validators/authValidators.js';

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/register', authLimiter, registerValidator, validateRequest, register);
router.post('/login', authLimiter, loginValidator, validateRequest, login);
router.post(
  '/refresh',
  authLimiter,
  refreshTokenValidator,
  validateRequest,
  refreshSession,
);
router.post('/logout', protect, logout);
router.get('/me', protect, getCurrentUser);

export default router;

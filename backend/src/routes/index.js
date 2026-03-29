import express from 'express';

import adminRoutes from './adminRoutes.js';
import aiRoutes from './aiRoutes.js';
import authRoutes from './authRoutes.js';
import codeRoutes from './codeRoutes.js';
import companyRoutes from './companyRoutes.js';
import evaluationRoutes from './evaluationRoutes.js';
import interviewRoutes from './interviewRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import sessionRoutes from './sessionRoutes.js';
import userRoutes from './userRoutes.js';

const router = express.Router();

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: 'InterviewSync API is healthy',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/companies', companyRoutes);
router.use('/interviews', interviewRoutes);
router.use('/evaluations', evaluationRoutes);
router.use('/code', codeRoutes);
router.use('/ai', aiRoutes);
router.use('/notifications', notificationRoutes);
router.use('/sessions', sessionRoutes);
router.use('/admin', adminRoutes);

export default router;

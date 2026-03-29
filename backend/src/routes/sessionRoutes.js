import express from 'express';

import {
  getSessionByInterview,
  uploadRecording,
} from '../controllers/sessionController.js';
import { protect } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(protect);
router.get('/:interviewId', getSessionByInterview);
router.post('/:interviewId/recordings', upload.single('recording'), uploadRecording);

export default router;

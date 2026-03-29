import express from 'express';
import rateLimit from 'express-rate-limit';

import { executeCode } from '../controllers/codeController.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { executeCodeValidator } from '../validators/codeValidators.js';

const router = express.Router();

const codeLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/execute', codeLimiter, executeCodeValidator, validateRequest, executeCode);

export default router;

import express from 'express';

import {
  createCompany,
  listCompanies,
  updateCompany,
} from '../controllers/companyController.js';
import { ROLES } from '../constants/roles.js';
import { protect } from '../middleware/authMiddleware.js';
import { restrictTo } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(protect);
router.get('/', listCompanies);
router.post('/', restrictTo(ROLES.INTERVIEWER, ROLES.ADMIN), createCompany);
router.patch('/:id', restrictTo(ROLES.INTERVIEWER, ROLES.ADMIN), updateCompany);

export default router;

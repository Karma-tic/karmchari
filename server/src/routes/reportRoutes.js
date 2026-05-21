import { Router } from 'express';
import { summaryReport } from '../controllers/reportController.js';
import { allowRoles, requireAuth } from '../middleware/auth.js';
import { ROLES } from '../models/index.js';

export const reportRoutes = Router();

reportRoutes.use(requireAuth, allowRoles(ROLES.ADMIN, ROLES.MANAGER));
reportRoutes.get('/summary', summaryReport);

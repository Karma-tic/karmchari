import { Router } from 'express';
import { createExpense, decideExpense, listExpenses } from '../controllers/expenseController.js';
import { allowRoles, requireAuth } from '../middleware/auth.js';
import { uploadBill } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import { ROLES } from '../models/index.js';
import { createExpenseSchema, decideExpenseSchema } from '../validators/expenseSchemas.js';

export const expenseRoutes = Router();

expenseRoutes.use(requireAuth);
expenseRoutes.get('/', listExpenses);
expenseRoutes.post('/', uploadBill.single('bill'), validate(createExpenseSchema), createExpense);
expenseRoutes.patch('/:id/decision', allowRoles(ROLES.ADMIN, ROLES.MANAGER), validate(decideExpenseSchema), decideExpense);

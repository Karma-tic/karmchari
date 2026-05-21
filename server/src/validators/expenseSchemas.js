import { z } from 'zod';
import { idParam } from './common.js';

export const createExpenseSchema = z.object({
  body: z.object({
    title: z.string().trim().min(2).max(160),
    amount: z.coerce.number().positive().max(999999999.99),
    category: z.string().trim().min(2).max(80),
    note: z.string().trim().max(3000).optional().or(z.literal('')),
    projectId: z.coerce.number().int().positive().optional().or(z.literal('').transform(() => undefined))
  })
});

export const decideExpenseSchema = idParam.extend({
  body: z.object({
    status: z.enum(['approved', 'rejected']),
    decisionNote: z.string().trim().max(1000).optional().or(z.literal(''))
  })
});

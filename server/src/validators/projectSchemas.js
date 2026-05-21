import { z } from 'zod';
import { idParam, optionalDate } from './common.js';

const projectBody = z.object({
  name: z.string().trim().min(2).max(160),
  description: z.string().trim().max(3000).optional().or(z.literal('')),
  status: z.enum(['planned', 'active', 'completed', 'on_hold']).default('planned'),
  startDate: optionalDate,
  endDate: optionalDate,
  managerId: z.coerce.number().int().positive().optional()
});

export const createProjectSchema = z.object({ body: projectBody });

export const updateProjectSchema = idParam.extend({
  body: projectBody.partial()
});

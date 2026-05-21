import { z } from 'zod';
import { idParam, optionalDate } from './common.js';

export const createTaskSchema = z.object({
  body: z.object({
    title: z.string().trim().min(2).max(160),
    description: z.string().trim().max(3000).optional().or(z.literal('')),
    status: z.enum(['todo', 'in_progress', 'blocked', 'completed']).default('todo'),
    priority: z.enum(['low', 'medium', 'high']).default('medium'),
    dueDate: optionalDate,
    projectId: z.coerce.number().int().positive(),
    assignedToId: z.coerce.number().int().positive()
  })
});

export const updateTaskSchema = idParam.extend({
  body: z.object({
    title: z.string().trim().min(2).max(160).optional(),
    description: z.string().trim().max(3000).optional().or(z.literal('')),
    status: z.enum(['todo', 'in_progress', 'blocked', 'completed']).optional(),
    priority: z.enum(['low', 'medium', 'high']).optional(),
    dueDate: optionalDate,
    projectId: z.coerce.number().int().positive().optional(),
    assignedToId: z.coerce.number().int().positive().optional()
  })
});

export const updateTaskStatusSchema = idParam.extend({
  body: z.object({
    status: z.enum(['todo', 'in_progress', 'blocked', 'completed'])
  })
});

import { z } from 'zod';
import { ROLES } from '../models/index.js';
import { idParam, phone, strongPassword } from './common.js';

const userBody = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  phone,
  password: strongPassword,
  role: z.enum([ROLES.MANAGER, ROLES.EMPLOYEE])
});

export const createUserSchema = z.object({ body: userBody });

export const updateUserSchema = idParam.extend({
  body: z.object({
    name: z.string().trim().min(2).max(120).optional(),
    email: z.string().trim().email().max(180).optional(),
    phone: phone.optional(),
    password: strongPassword.optional(),
    role: z.enum([ROLES.MANAGER, ROLES.EMPLOYEE]).optional(),
    isActive: z.boolean().optional()
  })
});

export const updateRoleSchema = idParam.extend({
  body: z.object({
    role: z.enum([ROLES.MANAGER, ROLES.EMPLOYEE])
  })
});

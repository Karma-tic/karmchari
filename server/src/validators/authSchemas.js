import { z } from 'zod';

export const loginSchema = z.object({
  body: z.object({
    identifier: z.string().trim().min(3).max(180),
    password: z.string().min(1).max(72)
  })
});

import { z } from 'zod';

export const idParam = z.object({
  params: z.object({
    id: z.coerce.number().int().positive()
  })
});

export const optionalDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD')
  .optional()
  .or(z.literal('').transform(() => undefined));

export const strongPassword = z
  .string()
  .min(8)
  .max(72)
  .regex(/[A-Z]/, 'Password must include an uppercase letter')
  .regex(/[a-z]/, 'Password must include a lowercase letter')
  .regex(/[0-9]/, 'Password must include a number');

export const phone = z.string().regex(/^[0-9+ -]{8,20}$/, 'Enter a valid phone number');

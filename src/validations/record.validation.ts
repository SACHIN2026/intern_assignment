import { z } from 'zod';

export const recordSchema = z.object({
  amount: z.number().positive(),
  type: z.enum(['INCOME', 'EXPENSE']),
  category: z.string().min(1),
  date: z.string().datetime(), // ISO 8601 string
  notes: z.string().optional(),
});
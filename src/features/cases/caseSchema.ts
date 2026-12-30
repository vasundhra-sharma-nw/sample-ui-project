import { z } from 'zod';
import { CASE_CHANNELS, CASE_PRIORITIES, CASE_STATUSES } from '@/api/types';

export const caseSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, 'Title must be at least 5 characters')
    .max(120, 'Title must be at most 120 characters'),
  customer: z.string().min(1, 'Choose a customer'),
  assignee: z.string().min(1, 'Choose an assignee'),
  status: z.enum(CASE_STATUSES),
  priority: z.enum(CASE_PRIORITIES),
  channel: z.enum(CASE_CHANNELS),
  amount: z
    .number({ invalid_type_error: 'Amount must be a number' })
    .min(0, 'Amount cannot be negative')
    .max(1_000_000, 'Amount must be at most 1,000,000'),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a due date'),
  tags: z.array(z.string().trim().min(1)).max(6, 'Use at most 6 tags'),
});

export type CaseFormValues = z.infer<typeof caseSchema>;

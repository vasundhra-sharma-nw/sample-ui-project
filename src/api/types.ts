export const CASE_STATUSES = ['open', 'in_progress', 'on_hold', 'resolved', 'closed'] as const;
export const CASE_PRIORITIES = ['low', 'medium', 'high', 'critical'] as const;
export const CASE_CHANNELS = ['email', 'phone', 'chat', 'portal'] as const;

export type CaseStatus = (typeof CASE_STATUSES)[number];
export type CasePriority = (typeof CASE_PRIORITIES)[number];
export type CaseChannel = (typeof CASE_CHANNELS)[number];

export interface SupportCase {
  id: string;
  title: string;
  customer: string;
  assignee: string;
  status: CaseStatus;
  priority: CasePriority;
  channel: CaseChannel;
  /** Value at risk in USD. */
  amount: number;
  /** ISO date-time. */
  createdAt: string;
  /** Local calendar date, YYYY-MM-DD. */
  dueDate: string;
  /** ISO date-time, set when the case is resolved or closed. */
  resolvedAt?: string;
  tags: string[];
}

export type CaseInput = Omit<SupportCase, 'id' | 'createdAt' | 'resolvedAt'>;

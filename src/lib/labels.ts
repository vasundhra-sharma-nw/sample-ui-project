import type { ChipProps } from '@mui/material/Chip';
import type { CaseChannel, CasePriority, CaseStatus } from '@/api/types';

export const STATUS_LABELS: Record<CaseStatus, string> = {
  open: 'Open',
  in_progress: 'In progress',
  on_hold: 'On hold',
  resolved: 'Resolved',
  closed: 'Closed',
};

export const STATUS_COLORS: Record<CaseStatus, ChipProps['color']> = {
  open: 'info',
  in_progress: 'primary',
  on_hold: 'warning',
  resolved: 'success',
  closed: 'default',
};

export const PRIORITY_LABELS: Record<CasePriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical',
};

export const PRIORITY_COLORS: Record<CasePriority, ChipProps['color']> = {
  low: 'default',
  medium: 'info',
  high: 'warning',
  critical: 'error',
};

export const PRIORITY_RANK: Record<CasePriority, number> = { low: 1, medium: 2, high: 3, critical: 4 };

export const CHANNEL_LABELS: Record<CaseChannel, string> = {
  email: 'Email',
  phone: 'Phone',
  chat: 'Chat',
  portal: 'Portal',
};

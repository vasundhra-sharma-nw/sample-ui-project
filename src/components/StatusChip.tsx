import Chip from '@mui/material/Chip';
import type { CasePriority, CaseStatus } from '@/api/types';
import { PRIORITY_COLORS, PRIORITY_LABELS, STATUS_COLORS, STATUS_LABELS } from '@/lib/labels';

export function StatusChip({ status }: { status: CaseStatus }) {
  return <Chip size="small" label={STATUS_LABELS[status]} color={STATUS_COLORS[status]} variant="filled" />;
}

export function PriorityChip({ priority }: { priority: CasePriority }) {
  return (
    <Chip
      size="small"
      label={PRIORITY_LABELS[priority]}
      color={PRIORITY_COLORS[priority]}
      variant={priority === 'low' ? 'outlined' : 'filled'}
    />
  );
}

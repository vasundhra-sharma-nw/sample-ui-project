import DeleteOutline from '@mui/icons-material/DeleteOutline';
import EditOutlined from '@mui/icons-material/EditOutlined';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import type { ColDef, ICellRendererParams, ValueFormatterParams } from 'ag-grid-community';
import type { CasePriority, CaseStatus, SupportCase } from '@/api/types';
import { PriorityChip, StatusChip } from '@/components/StatusChip';
import { formatCurrency, formatDate, parseDate } from '@/lib/format';
import { CHANNEL_LABELS, PRIORITY_LABELS, PRIORITY_RANK, STATUS_LABELS } from '@/lib/labels';
import { isOverdue } from '@/lib/metrics';

/** Callbacks the grid hands to its cell renderers (AgGridReact `context`). */
export interface GridContext {
  onEdit: (c: SupportCase) => void;
  onDelete: (c: SupportCase) => void;
}

function dateComparator(filterDate: Date, cellValue: string | null): number {
  if (!cellValue) return -1;
  const cell = parseDate(cellValue);
  cell.setHours(0, 0, 0, 0);
  const wanted = new Date(filterDate);
  wanted.setHours(0, 0, 0, 0);
  return cell < wanted ? -1 : cell > wanted ? 1 : 0;
}

function StatusCell({ data }: ICellRendererParams<SupportCase>) {
  return data ? <StatusChip status={data.status} /> : null;
}

function PriorityCell({ data }: ICellRendererParams<SupportCase>) {
  return data ? <PriorityChip priority={data.priority} /> : null;
}

function TagsCell({ data }: ICellRendererParams<SupportCase>) {
  if (!data) return null;
  return (
    <Stack direction="row" spacing={0.5} alignItems="center" sx={{ height: '100%' }}>
      {data.tags.slice(0, 2).map((tag) => (
        <Chip key={tag} size="small" variant="outlined" label={tag} />
      ))}
      {data.tags.length > 2 && <Chip size="small" variant="outlined" label={`+${data.tags.length - 2}`} />}
    </Stack>
  );
}

function ActionsCell({ data, context }: ICellRendererParams<SupportCase>) {
  if (!data) return null;
  const grid = context as GridContext;
  return (
    <Stack direction="row" alignItems="center" sx={{ height: '100%' }}>
      <Tooltip title="Edit">
        <IconButton size="small" aria-label={`Edit ${data.id}`} onClick={() => grid.onEdit(data)}>
          <EditOutlined fontSize="small" />
        </IconButton>
      </Tooltip>
      <Tooltip title="Delete">
        <IconButton size="small" color="error" aria-label={`Delete ${data.id}`} onClick={() => grid.onDelete(data)}>
          <DeleteOutline fontSize="small" />
        </IconButton>
      </Tooltip>
    </Stack>
  );
}

export const defaultColDef: ColDef<SupportCase> = { sortable: true, filter: true, resizable: true };

export function buildColumns(): ColDef<SupportCase>[] {
  return [
    {
      field: 'id',
      headerName: 'Case',
      width: 130,
      pinned: 'left',
      checkboxSelection: true,
      headerCheckboxSelection: true,
    },
    { field: 'title', headerName: 'Title', flex: 2, minWidth: 280, tooltipField: 'title' },
    { field: 'customer', headerName: 'Customer', flex: 1, minWidth: 170 },
    { field: 'assignee', headerName: 'Assignee', flex: 1, minWidth: 150 },
    {
      field: 'status',
      headerName: 'Status',
      width: 150,
      cellRenderer: StatusCell,
      filterValueGetter: (p) => (p.data ? STATUS_LABELS[p.data.status as CaseStatus] : ''),
      getQuickFilterText: (p) => STATUS_LABELS[p.value as CaseStatus],
    },
    {
      field: 'priority',
      headerName: 'Priority',
      width: 130,
      cellRenderer: PriorityCell,
      comparator: (a: CasePriority, b: CasePriority) => PRIORITY_RANK[a] - PRIORITY_RANK[b],
      filterValueGetter: (p) => (p.data ? PRIORITY_LABELS[p.data.priority as CasePriority] : ''),
      getQuickFilterText: (p) => PRIORITY_LABELS[p.value as CasePriority],
    },
    {
      field: 'channel',
      headerName: 'Channel',
      width: 120,
      valueFormatter: (p: ValueFormatterParams<SupportCase>) => CHANNEL_LABELS[p.value as SupportCase['channel']] ?? '',
    },
    {
      field: 'amount',
      headerName: 'Value at risk',
      width: 150,
      type: 'numericColumn',
      filter: 'agNumberColumnFilter',
      valueFormatter: (p: ValueFormatterParams<SupportCase>) => formatCurrency(p.value as number),
    },
    {
      field: 'dueDate',
      headerName: 'Due',
      width: 140,
      filter: 'agDateColumnFilter',
      filterParams: { comparator: dateComparator },
      valueFormatter: (p: ValueFormatterParams<SupportCase>) => formatDate(p.value as string),
      cellClassRules: { 'cell-overdue': (p) => (p.data ? isOverdue(p.data, Date.now()) : false) },
    },
    {
      field: 'createdAt',
      headerName: 'Created',
      width: 140,
      sort: 'desc',
      filter: 'agDateColumnFilter',
      filterParams: { comparator: dateComparator },
      valueFormatter: (p: ValueFormatterParams<SupportCase>) => formatDate(p.value as string),
    },
    { field: 'tags', headerName: 'Tags', width: 190, filter: false, sortable: false, cellRenderer: TagsCell },
    {
      colId: 'actions',
      headerName: '',
      width: 100,
      pinned: 'right',
      sortable: false,
      filter: false,
      resizable: false,
      suppressMovable: true,
      cellRenderer: ActionsCell,
    },
  ];
}

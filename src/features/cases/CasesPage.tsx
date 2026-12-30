import { useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Add from '@mui/icons-material/Add';
import CheckCircleOutline from '@mui/icons-material/CheckCircleOutline';
import DeleteOutline from '@mui/icons-material/DeleteOutline';
import FileDownloadOutlined from '@mui/icons-material/FileDownloadOutlined';
import Search from '@mui/icons-material/Search';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { AgGridReact } from 'ag-grid-react';
import { CASE_PRIORITIES, CASE_STATUSES, type CaseStatus, type SupportCase } from '@/api/types';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { usePreferences } from '@/context/PreferencesContext';
import { useBulkStatus, useCases, useCreateCase, useDeleteCases, useUpdateCase } from '@/hooks/useCases';
import { PRIORITY_LABELS, STATUS_LABELS } from '@/lib/labels';
import { isOverdue } from '@/lib/metrics';
import { CaseFormDialog } from './CaseFormDialog';
import type { CaseFormValues } from './caseSchema';
import { buildColumns, defaultColDef, type GridContext } from './columns';

const PAGE_SIZES = [10, 15, 25, 50];

export default function CasesPage() {
  const { mode, density, pageSize } = usePreferences();
  const { data: cases = [], isLoading, isError, refetch } = useCases();
  const [params, setParams] = useSearchParams();
  const gridRef = useRef<AgGridReact<SupportCase>>(null);

  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<SupportCase[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<SupportCase | null>(null);
  const [deleteIds, setDeleteIds] = useState<string[] | null>(null);

  const createCase = useCreateCase();
  const updateCase = useUpdateCase();
  const bulkStatus = useBulkStatus();
  const deleteCases = useDeleteCases();

  const status = params.get('status') ?? 'all';
  const priority = params.get('priority') ?? 'all';
  const overdueOnly = params.get('overdue') === '1';

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value === null || value === 'all') next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const rows = useMemo(() => {
    const now = Date.now();
    return cases.filter(
      (c) =>
        (status === 'all' || c.status === status) &&
        (priority === 'all' || c.priority === priority) &&
        (!overdueOnly || isOverdue(c, now)),
    );
  }, [cases, status, priority, overdueOnly]);

  const columns = useMemo(() => buildColumns(), []);
  const context = useMemo<GridContext>(
    () => ({
      onEdit: (c) => {
        setEditing(c);
        setFormOpen(true);
      },
      onDelete: (c) => setDeleteIds([c.id]),
    }),
    [],
  );

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const submitForm = (values: CaseFormValues) => {
    const done = { onSuccess: () => setFormOpen(false) };
    if (editing) updateCase.mutate({ id: editing.id, patch: values }, done);
    else createCase.mutate(values, done);
  };

  const clearSelection = () => {
    gridRef.current?.api.deselectAll();
    setSelected([]);
  };

  const filtersActive = status !== 'all' || priority !== 'all' || overdueOnly || search !== '';

  return (
    <Stack spacing={2.5}>
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={2}>
        <Box>
          <Typography variant="h5">Cases</Typography>
          <Typography color="text.secondary" data-testid="result-count">
            {rows.length} of {cases.length} cases
          </Typography>
        </Box>
        <Stack direction="row" spacing={1} alignItems="flex-start">
          <Button
            startIcon={<FileDownloadOutlined />}
            onClick={() => gridRef.current?.api.exportDataAsCsv({ fileName: 'cases.csv' })}
            disabled={rows.length === 0}
          >
            Export CSV
          </Button>
          <Button variant="contained" startIcon={<Add />} onClick={openNew}>
            New case
          </Button>
        </Stack>
      </Stack>

      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ md: 'center' }}>
          <TextField
            size="small"
            placeholder="Search all columns"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            inputProps={{ 'aria-label': 'Search cases' }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search fontSize="small" />
                </InputAdornment>
              ),
            }}
            sx={{ minWidth: 260 }}
          />
          <TextField select size="small" label="Status" value={status} onChange={(e) => setParam('status', e.target.value)} sx={{ minWidth: 160 }}>
            <MenuItem value="all">All statuses</MenuItem>
            {CASE_STATUSES.map((s) => (
              <MenuItem key={s} value={s}>
                {STATUS_LABELS[s]}
              </MenuItem>
            ))}
          </TextField>
          <TextField select size="small" label="Priority" value={priority} onChange={(e) => setParam('priority', e.target.value)} sx={{ minWidth: 160 }}>
            <MenuItem value="all">All priorities</MenuItem>
            {CASE_PRIORITIES.map((p) => (
              <MenuItem key={p} value={p}>
                {PRIORITY_LABELS[p]}
              </MenuItem>
            ))}
          </TextField>
          <Chip
            label="Overdue only"
            color={overdueOnly ? 'error' : 'default'}
            variant={overdueOnly ? 'filled' : 'outlined'}
            onClick={() => setParam('overdue', overdueOnly ? null : '1')}
          />
          {filtersActive && (
            <Button
              size="small"
              onClick={() => {
                setSearch('');
                setParams({}, { replace: true });
              }}
            >
              Clear filters
            </Button>
          )}
        </Stack>

        <Collapse in={selected.length > 0}>
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mt: 2 }}>
            <Typography variant="body2">{selected.length} selected</Typography>
            <Button
              size="small"
              startIcon={<CheckCircleOutline />}
              disabled={bulkStatus.isPending}
              onClick={() =>
                bulkStatus.mutate(
                  { ids: selected.map((c) => c.id), status: 'resolved' satisfies CaseStatus },
                  { onSuccess: clearSelection },
                )
              }
            >
              Mark resolved
            </Button>
            <Button size="small" color="error" startIcon={<DeleteOutline />} onClick={() => setDeleteIds(selected.map((c) => c.id))}>
              Delete
            </Button>
            <Button size="small" onClick={clearSelection}>
              Clear selection
            </Button>
          </Stack>
        </Collapse>
      </Paper>

      {isError && (
        <Alert severity="error" action={<Button onClick={() => void refetch()}>Try again</Button>}>
          The cases could not be loaded.
        </Alert>
      )}

      {isLoading ? (
        <Skeleton variant="rounded" height={460} />
      ) : (
        <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
          <div
            className={mode === 'dark' ? 'ag-theme-alpine-dark' : 'ag-theme-alpine'}
            style={{ height: 'calc(100vh - 360px)', minHeight: 460, width: '100%' }}
          >
            <AgGridReact<SupportCase>
              ref={gridRef}
              rowData={rows}
              columnDefs={columns}
              defaultColDef={defaultColDef}
              context={context}
              getRowId={(p) => p.data.id}
              quickFilterText={search}
              rowSelection="multiple"
              suppressRowClickSelection
              onSelectionChanged={(e) => setSelected(e.api.getSelectedRows())}
              pagination
              paginationPageSize={pageSize}
              paginationPageSizeSelector={PAGE_SIZES}
              rowHeight={density === 'compact' ? 36 : 48}
              headerHeight={density === 'compact' ? 36 : 44}
              suppressCellFocus
              tooltipShowDelay={400}
              overlayNoRowsTemplate="No cases match the current filters"
            />
          </div>
        </Paper>
      )}

      <CaseFormDialog
        open={formOpen}
        initial={editing}
        busy={createCase.isPending || updateCase.isPending}
        onClose={() => setFormOpen(false)}
        onSubmit={submitForm}
      />
      <ConfirmDialog
        open={deleteIds !== null}
        title={deleteIds && deleteIds.length > 1 ? `Delete ${deleteIds.length} cases?` : 'Delete this case?'}
        message="This cannot be undone. You can bring the sample cases back from Settings."
        confirmLabel="Delete"
        destructive
        busy={deleteCases.isPending}
        onClose={() => setDeleteIds(null)}
        onConfirm={() => {
          if (!deleteIds) return;
          deleteCases.mutate(deleteIds, {
            onSuccess: () => {
              setDeleteIds(null);
              clearSelection();
            },
          });
        }}
      />
    </Stack>
  );
}

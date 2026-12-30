import { useEffect, type FormEvent } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Autocomplete from '@mui/material/Autocomplete';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import FormLabel from '@mui/material/FormLabel';
import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs';
import { ASSIGNEES, CUSTOMERS, TAGS } from '@/api/mockDb';
import { CASE_CHANNELS, CASE_PRIORITIES, CASE_STATUSES, type SupportCase } from '@/api/types';
import { CHANNEL_LABELS, PRIORITY_LABELS, STATUS_LABELS } from '@/lib/labels';
import { caseSchema, type CaseFormValues } from './caseSchema';

interface CaseFormDialogProps {
  open: boolean;
  /** The case being edited, or null to create a new one. */
  initial: SupportCase | null;
  busy?: boolean;
  onClose: () => void;
  onSubmit: (values: CaseFormValues) => void;
}

function toDefaults(initial: SupportCase | null): CaseFormValues {
  if (initial) {
    const { title, customer, assignee, status, priority, channel, amount, dueDate, tags } = initial;
    return { title, customer, assignee, status, priority, channel, amount, dueDate, tags };
  }
  return {
    title: '',
    customer: CUSTOMERS[0],
    assignee: ASSIGNEES[0],
    status: 'open',
    priority: 'medium',
    channel: 'email',
    amount: 0,
    dueDate: dayjs().add(7, 'day').format('YYYY-MM-DD'),
    tags: [],
  };
}

export function CaseFormDialog({ open, initial, busy = false, onClose, onSubmit }: CaseFormDialogProps) {
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CaseFormValues>({ resolver: zodResolver(caseSchema), defaultValues: toDefaults(initial) });

  useEffect(() => {
    if (open) reset(toDefaults(initial));
  }, [open, initial, reset]);

  return (
    <Dialog
      open={open}
      onClose={busy ? undefined : onClose}
      fullWidth
      maxWidth="md"
      PaperProps={{
        component: 'form',
        noValidate: true,
        onSubmit: (event: FormEvent<HTMLFormElement>) => void handleSubmit(onSubmit)(event),
      }}
    >
      <DialogTitle>{initial ? `Edit ${initial.id}` : 'New case'}</DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={2} sx={{ pt: 0.5 }}>
          <Grid item xs={12}>
            <TextField
              {...register('title')}
              label="Title"
              fullWidth
              required
              error={Boolean(errors.title)}
              helperText={errors.title?.message}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <Controller
              name="customer"
              control={control}
              render={({ field }) => (
                <TextField {...field} select label="Customer" fullWidth error={Boolean(errors.customer)} helperText={errors.customer?.message}>
                  {CUSTOMERS.map((c) => (
                    <MenuItem key={c} value={c}>
                      {c}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Controller
              name="assignee"
              control={control}
              render={({ field }) => (
                <TextField {...field} select label="Assignee" fullWidth error={Boolean(errors.assignee)} helperText={errors.assignee?.message}>
                  {ASSIGNEES.map((a) => (
                    <MenuItem key={a} value={a}>
                      {a}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <TextField {...field} select label="Status" fullWidth>
                  {CASE_STATUSES.map((s) => (
                    <MenuItem key={s} value={s}>
                      {STATUS_LABELS[s]}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <Controller
              name="channel"
              control={control}
              render={({ field }) => (
                <TextField {...field} select label="Channel" fullWidth>
                  {CASE_CHANNELS.map((c) => (
                    <MenuItem key={c} value={c}>
                      {CHANNEL_LABELS[c]}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <Controller
              name="dueDate"
              control={control}
              render={({ field }) => (
                <DatePicker
                  label="Due date"
                  value={field.value ? dayjs(field.value) : null}
                  onChange={(value) => field.onChange(value && value.isValid() ? value.format('YYYY-MM-DD') : '')}
                  slotProps={{
                    textField: { fullWidth: true, error: Boolean(errors.dueDate), helperText: errors.dueDate?.message },
                  }}
                />
              )}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <FormControl error={Boolean(errors.priority)}>
              <FormLabel sx={{ mb: 0.5, fontSize: 12 }}>Priority</FormLabel>
              <Controller
                name="priority"
                control={control}
                render={({ field }) => (
                  <ToggleButtonGroup
                    exclusive
                    size="small"
                    color="primary"
                    value={field.value}
                    onChange={(_, value: string | null) => value && field.onChange(value)}
                    aria-label="Priority"
                  >
                    {CASE_PRIORITIES.map((p) => (
                      <ToggleButton key={p} value={p}>
                        {PRIORITY_LABELS[p]}
                      </ToggleButton>
                    ))}
                  </ToggleButtonGroup>
                )}
              />
              {errors.priority && <FormHelperText>{errors.priority.message}</FormHelperText>}
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Controller
              name="amount"
              control={control}
              render={({ field }) => (
                <TextField
                  label="Value at risk (USD)"
                  type="number"
                  fullWidth
                  inputProps={{ min: 0, step: 10 }}
                  name={field.name}
                  inputRef={field.ref}
                  onBlur={field.onBlur}
                  value={Number.isNaN(field.value) ? '' : field.value}
                  onChange={(e) => field.onChange(e.target.value === '' ? Number.NaN : Number(e.target.value))}
                  error={Boolean(errors.amount)}
                  helperText={errors.amount?.message}
                />
              )}
            />
          </Grid>

          <Grid item xs={12}>
            <Controller
              name="tags"
              control={control}
              render={({ field }) => (
                <Autocomplete
                  multiple
                  freeSolo
                  options={[...TAGS]}
                  value={field.value}
                  onChange={(_, value) => field.onChange(value)}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Tags"
                      placeholder="Add a tag and press Enter"
                      error={Boolean(errors.tags)}
                      helperText={errors.tags?.message ?? 'Up to 6 tags'}
                    />
                  )}
                />
              )}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} disabled={busy}>
          Cancel
        </Button>
        <Button type="submit" variant="contained" disabled={busy}>
          {initial ? 'Save changes' : 'Create case'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

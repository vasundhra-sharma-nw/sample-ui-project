import { useState } from 'react';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { usePreferences, type Density } from '@/context/PreferencesContext';
import { useResetDemoData } from '@/hooks/useCases';

const PAGE_SIZES = [10, 15, 25, 50];

export default function SettingsPage() {
  const { mode, toggleMode, density, setDensity, pageSize, setPageSize } = usePreferences();
  const reset = useResetDemoData();
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <Stack spacing={3} sx={{ maxWidth: 760 }}>
      <div>
        <Typography variant="h5">Settings</Typography>
        <Typography color="text.secondary">Preferences are saved in this browser.</Typography>
      </div>

      <Card>
        <CardHeader title="Appearance" />
        <CardContent>
          <Stack spacing={3}>
            <FormControlLabel
              control={<Switch checked={mode === 'dark'} onChange={toggleMode} />}
              label="Dark mode"
            />
            <div>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Table density
              </Typography>
              <ToggleButtonGroup
                exclusive
                size="small"
                color="primary"
                value={density}
                onChange={(_, value: Density | null) => value && setDensity(value)}
                aria-label="Table density"
              >
                <ToggleButton value="comfortable">Comfortable</ToggleButton>
                <ToggleButton value="compact">Compact</ToggleButton>
              </ToggleButtonGroup>
            </div>
            <TextField
              select
              size="small"
              label="Rows per page"
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              sx={{ maxWidth: 200 }}
            >
              {PAGE_SIZES.map((n) => (
                <MenuItem key={n} value={n}>
                  {n}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardHeader title="Demo data" subheader="The 240 sample cases live in your browser storage." />
        <Divider />
        <CardContent>
          <Button color="error" variant="outlined" onClick={() => setConfirmOpen(true)} disabled={reset.isPending}>
            Reset demo data
          </Button>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={confirmOpen}
        title="Reset demo data?"
        message="Every change you made to the sample cases is replaced with a fresh set."
        confirmLabel="Reset"
        destructive
        busy={reset.isPending}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => reset.mutate(undefined, { onSuccess: () => setConfirmOpen(false) })}
      />
    </Stack>
  );
}

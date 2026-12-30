import { useMemo, type ReactNode } from 'react';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { NotificationProvider } from '@/context/NotificationContext';
import { PreferencesProvider, usePreferences } from '@/context/PreferencesContext';
import { buildTheme } from '@/theme/theme';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, refetchOnWindowFocus: false, retry: 1 } },
});

function Themed({ children }: { children: ReactNode }) {
  const { mode } = usePreferences();
  const theme = useMemo(() => buildTheme(mode), [mode]);
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline enableColorScheme />
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <NotificationProvider>
          <ErrorBoundary>{children}</ErrorBoundary>
        </NotificationProvider>
      </LocalizationProvider>
    </ThemeProvider>
  );
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <PreferencesProvider>
        <Themed>{children}</Themed>
      </PreferencesProvider>
    </QueryClientProvider>
  );
}

import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { NotificationProvider } from '@/context/NotificationContext';
import { PreferencesProvider } from '@/context/PreferencesContext';
import { buildTheme } from '@/theme/theme';

export function renderWithProviders(ui: ReactElement, { route = '/' }: { route?: string } = {}) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <PreferencesProvider>
        <ThemeProvider theme={buildTheme('light')}>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <NotificationProvider>
              <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
            </NotificationProvider>
          </LocalizationProvider>
        </ThemeProvider>
      </PreferencesProvider>
    </QueryClientProvider>,
  );
}

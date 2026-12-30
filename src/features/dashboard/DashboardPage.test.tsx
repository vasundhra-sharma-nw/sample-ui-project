import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { readCases, resetCases } from '@/api/mockDb';
import { formatCurrency } from '@/lib/format';
import { computeKpis } from '@/lib/metrics';
import { renderWithProviders } from '@/test-utils';
import DashboardPage from './DashboardPage';

// The charts measure their own size, which jsdom cannot do. Their data is covered by the metrics tests.
vi.mock('@mui/x-charts/BarChart', () => ({ BarChart: () => <div data-testid="bar-chart" /> }));
vi.mock('@mui/x-charts/LineChart', () => ({ LineChart: () => <div data-testid="line-chart" /> }));
vi.mock('@mui/x-charts/PieChart', () => ({ PieChart: () => <div data-testid="pie-chart" /> }));

beforeEach(() => {
  resetCases();
});

describe('DashboardPage', () => {
  it('shows the KPIs worked out from the cases', async () => {
    renderWithProviders(<DashboardPage />);
    const expected = computeKpis(readCases(), Date.now());

    await waitFor(() => expect(screen.getByTestId('kpi-open')).toHaveTextContent(String(expected.open)));
    expect(screen.getByTestId('kpi-overdue')).toHaveTextContent(String(expected.overdue));
    expect(screen.getByTestId('kpi-exposure')).toHaveTextContent(formatCurrency(expected.exposure));
    expect(screen.getByTestId('kpi-sla').textContent).toMatch(/^\d+\.\d%$/);
  });

  it('renders the three charts and a link to the overdue list', async () => {
    renderWithProviders(<DashboardPage />);
    expect(await screen.findByTestId('bar-chart')).toBeInTheDocument();
    expect(screen.getByTestId('pie-chart')).toBeInTheDocument();
    expect(screen.getByTestId('line-chart')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View all overdue' })).toHaveAttribute('href', '/cases?overdue=1');
  });
});

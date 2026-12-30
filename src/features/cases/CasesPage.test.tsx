import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { resetCases } from '@/api/mockDb';
import { renderWithProviders } from '@/test-utils';
import CasesPage from './CasesPage';

beforeEach(() => {
  resetCases();
});

const counter = () => screen.getByTestId('result-count');

describe('CasesPage', () => {
  it('loads the cases into the grid', async () => {
    renderWithProviders(<CasesPage />);
    await waitFor(() => expect(counter()).toHaveTextContent('240 of 240 cases'));
    expect(await screen.findByRole('treegrid')).toBeInTheDocument();
  });

  it('narrows the list with the priority filter from the address', async () => {
    renderWithProviders(<CasesPage />, { route: '/cases?priority=critical' });
    await waitFor(() => expect(counter()).toHaveTextContent(/of 240 cases/));
    expect(counter().textContent).not.toContain('240 of');
    expect(screen.getByRole('button', { name: 'Clear filters' })).toBeInTheDocument();
  });

  it('shows only overdue cases when Overdue only is on', async () => {
    renderWithProviders(<CasesPage />, { route: '/cases?overdue=1' });
    await waitFor(() => expect(counter()).toHaveTextContent(/of 240 cases/));
    expect(counter().textContent).not.toContain('240 of');
  });

  it('creates a case from the form and updates the count', async () => {
    renderWithProviders(<CasesPage />);
    await waitFor(() => expect(counter()).toHaveTextContent('240 of 240 cases'));

    await userEvent.click(screen.getByRole('button', { name: 'New case' }));
    const dialog = await screen.findByRole('dialog');
    await userEvent.type(within(dialog).getByLabelText(/Title/), 'Customer cannot download invoice');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Create case' }));

    expect(await screen.findByText('Case CS-1241 created')).toBeInTheDocument();
    await waitFor(() => expect(counter()).toHaveTextContent('241 of 241 cases'));
  });
});

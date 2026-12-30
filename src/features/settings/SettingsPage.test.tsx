import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { deleteCases, listCases } from '@/api/casesApi';
import { resetCases } from '@/api/mockDb';
import { renderWithProviders } from '@/test-utils';
import SettingsPage from './SettingsPage';

beforeEach(() => {
  resetCases();
});

describe('SettingsPage', () => {
  it('saves the dark mode choice', async () => {
    renderWithProviders(<SettingsPage />);
    await userEvent.click(screen.getByLabelText('Dark mode'));
    expect(JSON.parse(localStorage.getItem('ops-console:preferences') ?? '{}').mode).toBe('dark');
  });

  it('asks before resetting and then restores the demo data', async () => {
    const [first] = await listCases();
    await deleteCases([first.id]);
    expect(await listCases()).toHaveLength(239);

    renderWithProviders(<SettingsPage />);
    await userEvent.click(screen.getByRole('button', { name: 'Reset demo data' }));
    const dialog = await screen.findByRole('dialog');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Reset' }));

    expect(await screen.findByText('Demo data reset (240 cases)')).toBeInTheDocument();
    await waitFor(async () => expect(await listCases()).toHaveLength(240));
  });
});

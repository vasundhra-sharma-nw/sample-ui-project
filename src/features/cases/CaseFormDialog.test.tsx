import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '@/test-utils';
import { CaseFormDialog } from './CaseFormDialog';

describe('CaseFormDialog', () => {
  it('shows a validation message and does not submit an empty title', async () => {
    const onSubmit = vi.fn();
    renderWithProviders(<CaseFormDialog open initial={null} onClose={() => {}} onSubmit={onSubmit} />);

    await userEvent.click(screen.getByRole('button', { name: 'Create case' }));

    expect(await screen.findByText('Title must be at least 5 characters')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits the typed values when the form is valid', async () => {
    const onSubmit = vi.fn();
    renderWithProviders(<CaseFormDialog open initial={null} onClose={() => {}} onSubmit={onSubmit} />);

    await userEvent.type(screen.getByLabelText(/Title/), 'Duplicate invoice for March');
    await userEvent.click(screen.getByRole('button', { name: 'Create case' }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0][0]).toMatchObject({
      title: 'Duplicate invoice for March',
      status: 'open',
      priority: 'medium',
      amount: 0,
    });
  });

  it('rejects a negative amount', async () => {
    const onSubmit = vi.fn();
    renderWithProviders(<CaseFormDialog open initial={null} onClose={() => {}} onSubmit={onSubmit} />);

    await userEvent.type(screen.getByLabelText(/Title/), 'Duplicate invoice for March');
    const amount = screen.getByLabelText('Value at risk (USD)');
    await userEvent.clear(amount);
    await userEvent.type(amount, '-5');
    await userEvent.click(screen.getByRole('button', { name: 'Create case' }));

    expect(await screen.findByText('Amount cannot be negative')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('calls onClose from Cancel', async () => {
    const onClose = vi.fn();
    renderWithProviders(<CaseFormDialog open initial={null} onClose={onClose} onSubmit={() => {}} />);
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalled();
  });
});

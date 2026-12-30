import { beforeEach, describe, expect, it } from 'vitest';
import { bulkUpdateStatus, createCase, deleteCases, listCases, resetDemoData, updateCase } from './casesApi';
import { resetCases } from './mockDb';
import type { CaseInput } from './types';

const input: CaseInput = {
  title: 'Printer on floor 3 is offline',
  customer: 'Aldwych Logistics',
  assignee: 'Priya Nair',
  status: 'open',
  priority: 'high',
  channel: 'portal',
  amount: 450,
  dueDate: '2026-12-31',
  tags: ['access'],
};

beforeEach(() => {
  resetCases();
});

describe('casesApi', () => {
  it('lists the seeded demo cases', async () => {
    const cases = await listCases();
    expect(cases).toHaveLength(240);
    expect(new Set(cases.map((c) => c.id)).size).toBe(240);
  });

  it('creates a case with the next id, newest first', async () => {
    const created = await createCase(input);
    expect(created.id).toBe('CS-1241');
    expect(created.createdAt).toBeTruthy();
    const cases = await listCases();
    expect(cases).toHaveLength(241);
    expect(cases[0].id).toBe('CS-1241');
  });

  it('sets resolvedAt when a case is resolved and clears it when reopened', async () => {
    const created = await createCase(input);
    const resolved = await updateCase(created.id, { status: 'resolved' });
    expect(resolved.resolvedAt).toBeTruthy();
    const reopened = await updateCase(created.id, { status: 'in_progress' });
    expect(reopened.resolvedAt).toBeUndefined();
  });

  it('rejects an update for an unknown case', async () => {
    await expect(updateCase('CS-0', { title: 'Nope nope' })).rejects.toThrow('CS-0 was not found');
  });

  it('updates the status of several cases at once', async () => {
    const [a, b] = await listCases();
    expect(await bulkUpdateStatus([a.id, b.id], 'closed')).toBe(2);
    const after = await listCases();
    expect(after.find((c) => c.id === a.id)?.status).toBe('closed');
    expect(after.find((c) => c.id === b.id)?.status).toBe('closed');
  });

  it('deletes cases and reports how many', async () => {
    const [a, b] = await listCases();
    expect(await deleteCases([a.id, b.id, 'CS-0'])).toBe(2);
    expect(await listCases()).toHaveLength(238);
  });

  it('brings the demo data back', async () => {
    const [a] = await listCases();
    await deleteCases([a.id]);
    expect(await resetDemoData()).toBe(240);
    expect(await listCases()).toHaveLength(240);
  });
});

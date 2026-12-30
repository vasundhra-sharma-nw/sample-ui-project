import { describe, expect, it } from 'vitest';
import type { SupportCase } from '@/api/types';
import { computeKpis, countByStatus, isOverdue, weeklyCreated, workloadByAssignee } from './metrics';

const NOW = new Date('2026-03-15T12:00:00').getTime();
const DAY = 86_400_000;

function makeCase(overrides: Partial<SupportCase>): SupportCase {
  return {
    id: 'CS-1',
    title: 'Sample case',
    customer: 'Aldwych Logistics',
    assignee: 'Priya Nair',
    status: 'open',
    priority: 'medium',
    channel: 'email',
    amount: 1000,
    createdAt: new Date(NOW - 2 * DAY).toISOString(),
    dueDate: '2026-03-20',
    tags: [],
    ...overrides,
  };
}

describe('isOverdue', () => {
  it('is true for an open case past its due day', () => {
    expect(isOverdue(makeCase({ dueDate: '2026-03-10' }), NOW)).toBe(true);
  });

  it('is false on the due day itself', () => {
    expect(isOverdue(makeCase({ dueDate: '2026-03-15' }), NOW)).toBe(false);
  });

  it('is false for a finished case', () => {
    expect(isOverdue(makeCase({ status: 'resolved', dueDate: '2026-03-01' }), NOW)).toBe(false);
  });
});

describe('computeKpis', () => {
  const cases = [
    makeCase({ id: 'CS-1', amount: 500 }),
    makeCase({ id: 'CS-2', dueDate: '2026-03-10', amount: 1500 }),
    makeCase({
      id: 'CS-3',
      status: 'resolved',
      dueDate: '2026-03-10',
      resolvedAt: new Date('2026-03-09T10:00:00').toISOString(),
    }),
    makeCase({
      id: 'CS-4',
      status: 'closed',
      dueDate: '2026-03-10',
      resolvedAt: new Date('2026-03-12T10:00:00').toISOString(),
    }),
  ];

  it('counts open and overdue cases and sums the exposure', () => {
    const kpis = computeKpis(cases, NOW);
    expect(kpis.total).toBe(4);
    expect(kpis.open).toBe(2);
    expect(kpis.overdue).toBe(1);
    expect(kpis.exposure).toBe(2000);
  });

  it('measures SLA compliance on finished cases only', () => {
    expect(computeKpis(cases, NOW).slaCompliance).toBe(50);
  });

  it('returns null SLA compliance and zero age when there is nothing to measure', () => {
    const kpis = computeKpis([], NOW);
    expect(kpis.slaCompliance).toBeNull();
    expect(kpis.avgOpenAgeDays).toBe(0);
  });
});

describe('countByStatus', () => {
  it('returns a zero for statuses with no cases', () => {
    const counts = countByStatus([makeCase({ status: 'on_hold' })], ['open', 'on_hold']);
    expect(counts).toEqual({ open: 0, on_hold: 1 });
  });
});

describe('weeklyCreated', () => {
  it('buckets cases by week, oldest first, and ignores older ones', () => {
    const cases = [
      makeCase({ createdAt: new Date(NOW - 1 * DAY).toISOString() }),
      makeCase({ createdAt: new Date(NOW - 2 * DAY).toISOString() }),
      makeCase({ createdAt: new Date(NOW - 9 * DAY).toISOString() }),
      makeCase({ createdAt: new Date(NOW - 200 * DAY).toISOString() }),
    ];
    const series = weeklyCreated(cases, NOW, 4);
    expect(series.values).toEqual([0, 0, 1, 2]);
    expect(series.labels).toHaveLength(4);
  });
});

describe('workloadByAssignee', () => {
  it('sorts by open cases and counts overdue ones', () => {
    const cases = [
      makeCase({ assignee: 'Ben Osei' }),
      makeCase({ assignee: 'Ben Osei', dueDate: '2026-03-01' }),
      makeCase({ assignee: 'Clara Jensen' }),
      makeCase({ assignee: 'Clara Jensen', status: 'closed' }),
    ];
    expect(workloadByAssignee(cases, NOW)).toEqual([
      { assignee: 'Ben Osei', open: 2, overdue: 1 },
      { assignee: 'Clara Jensen', open: 1, overdue: 0 },
    ]);
  });
});

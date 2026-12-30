import type { CasePriority, CaseStatus, SupportCase } from '@/api/types';

export const DAY_MS = 86_400_000;

export const isOpen = (c: SupportCase): boolean => c.status !== 'resolved' && c.status !== 'closed';

/** The last moment of the due day, local time. */
export const dueEnd = (c: SupportCase): number => new Date(`${c.dueDate}T23:59:59.999`).getTime();

export const isOverdue = (c: SupportCase, now: number): boolean => isOpen(c) && dueEnd(c) < now;

export interface Kpis {
  total: number;
  open: number;
  overdue: number;
  avgOpenAgeDays: number;
  /** Share of finished cases that were resolved on or before the due day, or null with no finished cases. */
  slaCompliance: number | null;
  /** Sum of the value at risk of open cases. */
  exposure: number;
}

export function computeKpis(cases: SupportCase[], now: number): Kpis {
  const open = cases.filter(isOpen);
  const finished = cases.filter((c) => !isOpen(c) && c.resolvedAt);
  const onTime = finished.filter((c) => new Date(c.resolvedAt as string).getTime() <= dueEnd(c)).length;
  const ageTotal = open.reduce((sum, c) => sum + (now - new Date(c.createdAt).getTime()) / DAY_MS, 0);

  return {
    total: cases.length,
    open: open.length,
    overdue: open.filter((c) => isOverdue(c, now)).length,
    avgOpenAgeDays: open.length === 0 ? 0 : ageTotal / open.length,
    slaCompliance: finished.length === 0 ? null : (onTime / finished.length) * 100,
    exposure: open.reduce((sum, c) => sum + c.amount, 0),
  };
}

export function countBy<K extends string>(
  cases: SupportCase[],
  pick: (c: SupportCase) => K,
  keys: readonly K[],
): Record<K, number> {
  const counts = Object.fromEntries(keys.map((k) => [k, 0])) as Record<K, number>;
  for (const c of cases) counts[pick(c)] += 1;
  return counts;
}

export const countByStatus = (cases: SupportCase[], keys: readonly CaseStatus[]) =>
  countBy(cases, (c) => c.status, keys);

export const countByPriority = (cases: SupportCase[], keys: readonly CasePriority[]) =>
  countBy(cases, (c) => c.priority, keys);

export interface WeeklySeries {
  labels: string[];
  values: number[];
}

/** Cases created per week for the last `weeks` weeks, oldest first. */
export function weeklyCreated(cases: SupportCase[], now: number, weeks = 8): WeeklySeries {
  const values = new Array<number>(weeks).fill(0);
  for (const c of cases) {
    const weeksAgo = Math.floor((now - new Date(c.createdAt).getTime()) / (7 * DAY_MS));
    if (weeksAgo >= 0 && weeksAgo < weeks) values[weeks - 1 - weeksAgo] += 1;
  }
  const label = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short' });
  const labels = values.map((_, i) => label.format(new Date(now - (weeks - 1 - i) * 7 * DAY_MS)));
  return { labels, values };
}

export interface Workload {
  assignee: string;
  open: number;
  overdue: number;
}

export function workloadByAssignee(cases: SupportCase[], now: number): Workload[] {
  const map = new Map<string, Workload>();
  for (const c of cases.filter(isOpen)) {
    const row = map.get(c.assignee) ?? { assignee: c.assignee, open: 0, overdue: 0 };
    row.open += 1;
    if (isOverdue(c, now)) row.overdue += 1;
    map.set(c.assignee, row);
  }
  return [...map.values()].sort((a, b) => b.open - a.open);
}

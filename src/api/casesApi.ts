import { readCases, resetCases, writeCases } from './mockDb';
import type { CaseInput, CaseStatus, SupportCase } from './types';

/**
 * Mock API for the demo. Every function is async and returns the same shapes a real REST backend would,
 * so this is the one file to replace when the console is wired to a real service.
 */
const latency = Number(import.meta.env.VITE_MOCK_LATENCY_MS ?? 300);
const delay = () => new Promise<void>((resolve) => setTimeout(resolve, latency));

const isFinished = (status: CaseStatus) => status === 'resolved' || status === 'closed';

function applyStatus(current: SupportCase, status: CaseStatus): SupportCase {
  const resolvedAt = isFinished(status) ? (current.resolvedAt ?? new Date().toISOString()) : undefined;
  return { ...current, status, resolvedAt };
}

export async function listCases(): Promise<SupportCase[]> {
  await delay();
  return [...readCases()];
}

export async function createCase(input: CaseInput): Promise<SupportCase> {
  await delay();
  const all = readCases();
  const lastNumber = all.reduce((max, c) => Math.max(max, Number(c.id.slice(3))), 1000);
  const created: SupportCase = {
    ...input,
    id: `CS-${lastNumber + 1}`,
    createdAt: new Date().toISOString(),
    resolvedAt: isFinished(input.status) ? new Date().toISOString() : undefined,
  };
  writeCases([created, ...all]);
  return created;
}

export async function updateCase(id: string, patch: Partial<CaseInput>): Promise<SupportCase> {
  await delay();
  const all = readCases();
  const current = all.find((c) => c.id === id);
  if (!current) throw new Error(`Case ${id} was not found`);
  let next: SupportCase = { ...current, ...patch };
  if (patch.status) next = applyStatus(next, patch.status);
  writeCases(all.map((c) => (c.id === id ? next : c)));
  return next;
}

export async function bulkUpdateStatus(ids: string[], status: CaseStatus): Promise<number> {
  await delay();
  const wanted = new Set(ids);
  let changed = 0;
  writeCases(
    readCases().map((c) => {
      if (!wanted.has(c.id)) return c;
      changed += 1;
      return applyStatus(c, status);
    }),
  );
  return changed;
}

export async function deleteCases(ids: string[]): Promise<number> {
  await delay();
  const wanted = new Set(ids);
  const all = readCases();
  const remaining = all.filter((c) => !wanted.has(c.id));
  writeCases(remaining);
  return all.length - remaining.length;
}

export async function resetDemoData(): Promise<number> {
  await delay();
  return resetCases().length;
}

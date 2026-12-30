import type { CaseChannel, CasePriority, CaseStatus, SupportCase } from './types';

export const CUSTOMERS = [
  'Aldwych Logistics',
  'Bluepeak Energy',
  'Cobalt Retail Group',
  'Delta Harbour Foods',
  'Evergreen Health',
  'Fenwick Insurance',
  'Granite Construction',
  'Helix Telecom',
  'Ironbridge Capital',
  'Juniper Travel',
  'Kestrel Aerospace',
  'Lumen Education',
] as const;

export const ASSIGNEES = [
  'Priya Nair',
  'Marcus Webb',
  'Sofia Alvarez',
  'Tom Hargreaves',
  'Aiko Tanaka',
  'Ben Osei',
  'Clara Jensen',
  'Dev Malhotra',
] as const;

export const TAGS = ['billing', 'shipping', 'access', 'api', 'contract', 'escalation', 'data', 'refund'] as const;

const TITLE_TEMPLATES = [
  'Invoice mismatch on order #{n}',
  'Cannot reset portal password',
  'Shipment delayed at customs, ref {n}',
  'Duplicate charge on corporate card',
  'API timeout during checkout',
  'Request for full data export',
  'Contract renewal question for plan {n}',
  'Refund not received after return {n}',
  'Onboarding access request for new team',
  'SLA breach escalation, ticket {n}',
  'Webhook deliveries failing intermittently',
  'Incorrect tax applied on invoice {n}',
];

const STORAGE_KEY = 'ops-console:cases:v1';
const DAY = 86_400_000;
const SLA_DAYS: Record<CasePriority, number> = { critical: 2, high: 4, medium: 7, low: 14 };

/** Small seeded random generator so the demo data looks the same on every machine. */
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function localDate(ms: number): string {
  const d = new Date(ms);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

export function generateCases(count = 240, now = Date.now()): SupportCase[] {
  const rand = mulberry32(20260101);
  const pick = <T,>(items: readonly T[]): T => items[Math.floor(rand() * items.length)];
  const channels: CaseChannel[] = ['email', 'phone', 'chat', 'portal'];
  const cases: SupportCase[] = [];

  for (let i = 0; i < count; i++) {
    const ageDays = Math.floor(rand() * 120);
    const createdMs = now - ageDays * DAY - Math.floor(rand() * DAY);
    const roll = rand();
    const priority: CasePriority = roll < 0.12 ? 'critical' : roll < 0.4 ? 'high' : roll < 0.78 ? 'medium' : 'low';
    const sla = SLA_DAYS[priority];

    // Older cases are more likely to be finished.
    const finishedChance = Math.min(0.92, ageDays / (sla * 2.2 + 4));
    let status: CaseStatus;
    let resolvedAt: string | undefined;
    if (rand() < finishedChance) {
      status = rand() < 0.55 ? 'closed' : 'resolved';
      const resolvedMs = Math.min(now - Math.floor(rand() * DAY), createdMs + sla * DAY * (0.3 + rand() * 1.4));
      resolvedAt = new Date(resolvedMs).toISOString();
    } else {
      status = pick<CaseStatus>(['open', 'open', 'in_progress', 'in_progress', 'on_hold']);
    }

    const tagCount = 1 + Math.floor(rand() * 3);
    const tags = Array.from(new Set(Array.from({ length: tagCount }, () => pick(TAGS))));

    cases.push({
      id: `CS-${1001 + i}`,
      title: pick(TITLE_TEMPLATES).replace('{n}', String(1000 + Math.floor(rand() * 9000))),
      customer: pick(CUSTOMERS),
      assignee: pick(ASSIGNEES),
      status,
      priority,
      channel: pick(channels),
      amount: Math.round((200 + rand() * rand() * 48000) / 10) * 10,
      createdAt: new Date(createdMs).toISOString(),
      dueDate: localDate(createdMs + sla * DAY),
      resolvedAt,
      tags,
    });
  }
  return cases;
}

let cache: SupportCase[] | null = null;

function persist(): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
  } catch {
    // Storage can be full or blocked. The demo still works for this session.
  }
}

export function readCases(): SupportCase[] {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) cache = JSON.parse(raw) as SupportCase[];
  } catch {
    cache = null;
  }
  if (!cache) {
    cache = generateCases();
    persist();
  }
  return cache;
}

export function writeCases(next: SupportCase[]): void {
  cache = next;
  persist();
}

export function resetCases(): SupportCase[] {
  cache = generateCases();
  persist();
  return cache;
}

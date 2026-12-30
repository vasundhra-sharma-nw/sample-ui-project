import { describe, expect, it } from 'vitest';
import { formatCurrency, formatDate, formatDays, formatPercent, parseDate } from './format';

describe('format', () => {
  it('formats currency without decimals', () => {
    expect(formatCurrency(12500)).toBe('$12,500');
  });

  it('formats a plain date as the same local calendar day', () => {
    expect(formatDate('2026-03-05')).toBe('05 Mar 2026');
    expect(parseDate('2026-03-05').getDate()).toBe(5);
  });

  it('shows a dash for a missing or invalid date', () => {
    expect(formatDate(undefined)).toBe('-');
    expect(formatDate('not a date')).toBe('-');
  });

  it('formats percentages and durations', () => {
    expect(formatPercent(87.456)).toBe('87.5%');
    expect(formatPercent(null)).toBe('-');
    expect(formatDays(3.14159)).toBe('3.1 days');
  });
});

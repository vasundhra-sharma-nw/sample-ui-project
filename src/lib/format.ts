const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const dateFormat = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

/** A plain YYYY-MM-DD is a local calendar day, not a UTC instant. */
export function parseDate(value: string): Date {
  return new Date(value.length === 10 ? `${value}T00:00:00` : value);
}

export function formatCurrency(value: number): string {
  return currency.format(value);
}

export function formatDate(value?: string): string {
  if (!value) return '-';
  const date = parseDate(value);
  return Number.isNaN(date.getTime()) ? '-' : dateFormat.format(date);
}

export function formatPercent(value: number | null): string {
  return value === null ? '-' : `${value.toFixed(1)}%`;
}

export function formatDays(value: number): string {
  return `${value.toFixed(1)} days`;
}

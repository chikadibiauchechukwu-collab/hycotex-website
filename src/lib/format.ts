const ngn = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  maximumFractionDigits: 0,
});

export function formatNaira(amount: number): string {
  return ngn.format(amount);
}

export function formatDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

/** Whole days between an ISO date and now. */
export function daysSince(iso: string, now: Date = new Date()): number {
  const d = new Date(`${iso}T00:00:00`);
  return Math.floor((now.getTime() - d.getTime()) / 86_400_000);
}

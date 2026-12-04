import type { StockStatus } from '@/types';

const map: Record<StockStatus, { label: string; cls: string }> = {
  in_stock: { label: 'In stock', cls: 'bg-graphite-50 text-graphite-800' },
  limited: { label: 'Limited stock', cls: 'bg-amber-100 text-amber-900' },
  on_order: { label: 'Available to order', cls: 'bg-charcoal-100 text-charcoal-700' },
  out_of_stock: { label: 'Out of stock', cls: 'bg-charcoal-100 text-charcoal-600' },
};

export function StockBadge({ status }: { status: StockStatus }) {
  const { label, cls } = map[status];
  return <span className={`rounded-sm px-2 py-0.5 font-mono text-[0.68rem] uppercase tracking-wider ${cls}`}>{label}</span>;
}

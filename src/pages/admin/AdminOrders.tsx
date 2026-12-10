import { useEffect, useState } from 'react';
import { ShoppingCart } from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { supabase } from '@/lib/supabase';
import { formatNaira } from '@/lib/format';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

interface OrderRow {
  id: string;
  order_number: string;
  customer_name: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  delivery_city: string | null;
  delivery_state: string | null;
  total_amount_ngn: number;
  status: string;
  payment_status: string;
  payment_reference: string | null;
  internal_notes: string | null;
  created_at: string;
}

const ORDER_STATUSES = ['Confirmed', 'Procurement', 'In Transit', 'Delivered', 'Cancelled'];
const PAYMENT_STATUSES = ['Pending', 'Awaiting Verification', 'Confirmed', 'Refunded'];

export default function AdminOrders() {
  useDocumentTitle('Orders — HYCOTEX Admin');
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!supabase) return;
    supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error: loadError }) => {
        if (loadError) setError(loadError.message);
        setOrders((data as OrderRow[]) ?? []);
        setLoading(false);
      });
  }, []);

  const updateOrder = async (id: string, patch: Partial<OrderRow>) => {
    if (!supabase) return;
    const { error: updateError } = await supabase.from('orders').update(patch).eq('id', id);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setError('');
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, ...patch } : o)));
  };

  return (
    <AdminLayout title="Order Management" subtitle="Track customer orders, verify payments, and manage fulfilment">
      {error && (
        <div className="mb-4 rounded-sm border border-ember-400/40 bg-ember-500/10 p-3 text-xs text-ember-200">
          {error}
        </div>
      )}
      {loading ? (
        <p className="text-sm text-charcoal-400">Loading orders…</p>
      ) : orders.length === 0 ? (
        <div className="rounded-sm border border-dashed border-white/15 bg-graphite-900/60 p-12 text-center">
          <ShoppingCart className="mx-auto h-9 w-9 text-charcoal-400" aria-hidden="true" />
          <h2 className="mt-4 font-display text-xl font-bold !text-white">No confirmed orders recorded</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-charcoal-300">
            Orders placed by customers will appear here with their unique reference, items, and payment status.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="rounded-sm border border-white/10 bg-graphite-900/90 p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-xs text-teal-300">{order.order_number}</p>
                  <h2 className="mt-1 font-display text-base font-bold !text-white">
                    {order.customer_name || 'Customer'}
                  </h2>
                  <p className="mt-0.5 text-xs text-charcoal-300">
                    {order.customer_email} · {order.customer_phone} ·{' '}
                    {[order.delivery_city, order.delivery_state].filter(Boolean).join(', ')}
                  </p>
                  <p className="mt-1 font-mono text-xs text-white">
                    Total: {order.total_amount_ngn > 0 ? formatNaira(Number(order.total_amount_ngn)) : 'On quotation'}
                  </p>
                </div>

                <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap">
                  <select
                    value={order.status}
                    onChange={(e) => void updateOrder(order.id, { status: e.target.value })}
                    aria-label={`Order status for ${order.order_number}`}
                    className="min-h-[44px] w-full rounded-sm border border-white/15 bg-graphite-950 px-3 py-2 text-xs text-white sm:min-h-[36px] sm:w-auto sm:py-1.5"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <select
                    value={order.payment_status}
                    onChange={(e) => void updateOrder(order.id, { payment_status: e.target.value })}
                    aria-label={`Payment status for ${order.order_number}`}
                    className="min-h-[44px] w-full rounded-sm border border-white/15 bg-graphite-950 px-3 py-2 text-xs text-white sm:min-h-[36px] sm:w-auto sm:py-1.5"
                  >
                    {PAYMENT_STATUSES.map((s) => (
                      <option key={s} value={s}>Pay: {s}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Boxes, Plus } from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { supabase } from '@/lib/supabase';
import type { DbInventoryRow, DbProduct, DbStockMovement } from '@/services/adminApi';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function AdminInventory() {
  useDocumentTitle('Inventory — HYCOTEX Admin');
  const [rows, setRows] = useState<DbInventoryRow[]>([]);
  const [products, setProducts] = useState<DbProduct[]>([]);
  const [movements, setMovements] = useState<DbStockMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [productId, setProductId] = useState('');
  const [movementType, setMovementType] = useState<'IN' | 'OUT' | 'ADJUSTMENT'>('IN');
  const [qty, setQty] = useState('1');
  const [reason, setReason] = useState('');
  const [reference, setReference] = useState('');

  const load = async () => {
    if (!supabase) return;
    setLoading(true);
    const [inv, mov, prod] = await Promise.all([
      supabase.from('inventory').select('*, products(name, sku)').order('last_updated_at', { ascending: false }),
      supabase.from('stock_movements').select('*, products(name)').order('created_at', { ascending: false }).limit(20),
      supabase.from('products').select('id, name, sku').order('name', { ascending: true }),
    ]);
    setRows((inv.data as DbInventoryRow[]) ?? []);
    setMovements((mov.data as DbStockMovement[]) ?? []);
    setProducts((prod.data as DbProduct[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, []);

  const handleMovement = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || !productId) return;
    const numQty = Math.max(1, parseInt(qty, 10) || 1);
    const delta = movementType === 'OUT' ? -numQty : numQty;

    setSaving(true);
    setError('');

    const existing = rows.find((r) => r.product_id === productId);
    const currentQty = existing?.available_quantity ?? 0;
    const nextQty = Math.max(0, currentQty + delta);
    const nextStatus = nextQty > 0 ? 'IN_STOCK' : 'SOURCING_REQUIRED';

    const { error: movErr } = await supabase.from('stock_movements').insert({
      product_id: productId,
      movement_type: movementType,
      quantity_delta: delta,
      reason: reason.trim() || null,
      reference: reference.trim() || null,
    });

    if (movErr) {
      setError(movErr.message);
      setSaving(false);
      return;
    }

    const { error: invErr } = await supabase.from('inventory').upsert(
      {
        product_id: productId,
        available_quantity: nextQty,
        availability_status: nextStatus,
        last_updated_at: new Date().toISOString(),
      },
      { onConflict: 'product_id' },
    );

    setSaving(false);
    if (invErr) {
      setError(invErr.message);
      return;
    }

    setReason('');
    setReference('');
    setQty('1');
    setShowForm(false);
    await load();
  };

  const inStock = rows.filter((r) => r.availability_status === 'IN_STOCK').length;
  const onRequest = rows.filter((r) => r.availability_status === 'AVAILABLE_ON_REQUEST').length;
  const sourcing = rows.filter((r) => r.availability_status === 'SOURCING_REQUIRED').length;

  return (
    <AdminLayout title="Inventory Management" subtitle="Track confirmed stock, low-stock alerts, and stock movements">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-sm border border-white/10 bg-graphite-900/90 p-5">
          <p className="font-mono text-[0.58rem] uppercase tracking-[0.16em] text-teal-300">IN STOCK</p>
          <p className="mt-2 font-display text-2xl font-bold text-white">{inStock}</p>
        </div>
        <div className="rounded-sm border border-white/10 bg-graphite-900/90 p-5">
          <p className="font-mono text-[0.58rem] uppercase tracking-[0.16em] text-ember-300">AVAILABLE ON REQUEST</p>
          <p className="mt-2 font-display text-2xl font-bold text-white">{onRequest}</p>
        </div>
        <div className="rounded-sm border border-white/10 bg-graphite-900/90 p-5">
          <p className="font-mono text-[0.58rem] uppercase tracking-[0.16em] text-charcoal-300">SOURCING REQUIRED</p>
          <p className="mt-2 font-display text-2xl font-bold text-white">{sourcing}</p>
        </div>
      </div>

      <div className="mt-5 flex justify-end">
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-2 rounded-sm bg-teal-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-400"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          {showForm ? 'Close Form' : 'Record Stock Movement'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleMovement} className="mt-4 space-y-3 rounded-sm border border-white/10 bg-graphite-900/90 p-5">
          {error && <p className="text-xs text-ember-300">{error}</p>}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <select
              required
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="rounded-sm border border-white/15 bg-graphite-950 px-3 py-2 text-xs text-white"
            >
              <option value="">Select product *</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <select
              value={movementType}
              onChange={(e) => setMovementType(e.target.value as 'IN' | 'OUT' | 'ADJUSTMENT')}
              className="rounded-sm border border-white/15 bg-graphite-950 px-3 py-2 text-xs text-white"
            >
              <option value="IN">Incoming (IN)</option>
              <option value="OUT">Outgoing (OUT)</option>
              <option value="ADJUSTMENT">Adjustment (+)</option>
            </select>
            <input
              type="number"
              min="1"
              required
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              placeholder="Quantity"
              className="rounded-sm border border-white/15 bg-graphite-950 px-3 py-2 text-xs text-white"
            />
            <input
              type="text"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="Reference (PO / Waybill)"
              className="rounded-sm border border-white/15 bg-graphite-950 px-3 py-2 text-xs text-white"
            />
          </div>
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Reason / Warehouse note"
            className="w-full rounded-sm border border-white/15 bg-graphite-950 px-3 py-2 text-xs text-white"
          />
          <button type="submit" disabled={saving} className="rounded-sm bg-teal-500 px-4 py-2 text-xs font-semibold text-white">
            {saving ? 'Recording…' : 'Save Stock Movement'}
          </button>
        </form>
      )}

      {loading ? (
        <p className="mt-6 text-sm text-charcoal-400">Loading inventory…</p>
      ) : rows.length === 0 ? (
        <div className="mt-6 rounded-sm border border-dashed border-white/15 bg-graphite-900/60 p-10 text-center">
          <Boxes className="mx-auto h-8 w-8 text-charcoal-400" aria-hidden="true" />
          <p className="mt-3 text-sm font-semibold text-white">No inventory records yet</p>
          <p className="mt-1 text-xs text-charcoal-400">Use Record Stock Movement above to log verified stock.</p>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-sm border border-white/10 bg-graphite-900/90">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 bg-graphite-950 font-mono text-[0.58rem] uppercase tracking-[0.14em] text-charcoal-400">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Available Qty</th>
                <th className="px-4 py-3">Threshold</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-white/5">
                  <td className="px-4 py-3 font-semibold text-white">{r.products?.name ?? 'Product'}</td>
                  <td className="px-4 py-3 font-mono text-white">{r.available_quantity}</td>
                  <td className="px-4 py-3 font-mono text-charcoal-400">{r.minimum_threshold}</td>
                  <td className="px-4 py-3 font-mono text-[0.6rem] text-teal-300">{r.availability_status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {movements.length > 0 && (
        <div className="mt-6 rounded-sm border border-white/10 bg-graphite-900/90 p-5">
          <p className="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-teal-300">Recent Stock Movements</p>
          <ul className="mt-3 divide-y divide-white/10 text-xs">
            {movements.map((m) => (
              <li key={m.id} className="flex items-center justify-between py-2">
                <span className="text-white">{m.products?.name ?? 'Product'} — {m.reason || m.movement_type}</span>
                <span className="font-mono text-teal-300">{m.quantity_delta > 0 ? `+${m.quantity_delta}` : m.quantity_delta}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </AdminLayout>
  );
}

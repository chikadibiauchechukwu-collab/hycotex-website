import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { FileSpreadsheet, Plus, Printer } from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { supabase } from '@/lib/supabase';
import { formatNaira } from '@/lib/format';
import type { DbCustomer, DbQuotation } from '@/services/adminApi';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

const QUOTE_STATUSES: DbQuotation['status'][] = ['Draft', 'Sent', 'Accepted', 'Expired', 'Declined'];

export default function AdminQuotations() {
  useDocumentTitle('Quotations — HYCOTEX Admin');
  const [quotes, setQuotes] = useState<DbQuotation[]>([]);
  const [customers, setCustomers] = useState<DbCustomer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [customerId, setCustomerId] = useState('');
  const [itemName, setItemName] = useState('');
  const [itemQty, setItemQty] = useState('1');
  const [unitPrice, setUnitPrice] = useState('0');
  const [deliveryCharge, setDeliveryCharge] = useState('0');
  const [installCharge, setInstallCharge] = useState('0');
  const [validityDays, setValidityDays] = useState('14');
  const [terms, setTerms] = useState('50% advance, 50% prior to dispatch. Validity subject to stock.');

  const load = async () => {
    if (!supabase) return;
    setLoading(true);
    const [quo, cust] = await Promise.all([
      supabase.from('quotations').select('*, customers(full_name, company_name)').order('created_at', { ascending: false }),
      supabase.from('customers').select('id, full_name, company_name').order('full_name', { ascending: true }),
    ]);
    setQuotes((quo.data as DbQuotation[]) ?? []);
    setCustomers((cust.data as DbCustomer[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, []);

  const qtyNum = Math.max(1, parseInt(itemQty, 10) || 1);
  const unitNum = Math.max(0, Number(unitPrice) || 0);
  const delivNum = Math.max(0, Number(deliveryCharge) || 0);
  const instNum = Math.max(0, Number(installCharge) || 0);
  const computedTotal = qtyNum * unitNum + delivNum + instNum;

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || !itemName.trim()) return;
    setSaving(true);
    setError('');
    const quoteNumber = `QT-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

    const { data: qData, error: qError } = await supabase
      .from('quotations')
      .insert({
        quote_number: quoteNumber,
        customer_id: customerId || null,
        delivery_charge_ngn: delivNum,
        installation_charge_ngn: instNum,
        total_amount_ngn: computedTotal,
        validity_days: Math.max(1, parseInt(validityDays, 10) || 14),
        terms_and_conditions: terms.trim() || null,
        status: 'Draft',
      })
      .select('id')
      .single();

    if (qError || !qData?.id) {
      setError(qError?.message || 'The quotation could not be saved.');
      setSaving(false);
      return;
    }

    const { error: itemError } = await supabase.from('quotation_items').insert({
      quotation_id: qData.id,
      product_name: itemName.trim(),
      quantity: qtyNum,
      unit_price_ngn: unitNum,
    });

    if (itemError) {
      setError(`Quotation ${quoteNumber} was created, but its line item failed: ${itemError.message}`);
      setSaving(false);
      await load();
      return;
    }

    setSaving(false);
    setItemName('');
    setShowForm(false);
    await load();
  };

  const updateStatus = async (id: string, status: DbQuotation['status']) => {
    if (!supabase) return;
    const { error: updateError } = await supabase.from('quotations').update({ status }).eq('id', id);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setError('');
    setQuotes((prev) => prev.map((q) => (q.id === id ? { ...q, status } : q)));
  };

  return (
    <AdminLayout title="Quotation Automation" subtitle="Create formal quotations, track validity, and export PDFs">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-charcoal-400">{quotes.length} quotation(s)</p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-sm border border-white/15 px-3 py-2 text-xs font-semibold text-white hover:border-teal-400"
          >
            <Printer className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
            Export PDF
          </button>
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-2 rounded-sm bg-teal-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-400"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {showForm ? 'Close Builder' : 'Create Quotation'}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-sm border border-ember-400/40 bg-ember-500/10 p-3 text-xs text-ember-200">
          {error}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleCreate} className="mb-6 space-y-3 rounded-sm border border-white/10 bg-graphite-900/90 p-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="rounded-sm border border-white/15 bg-graphite-950 px-3 py-2 text-xs text-white">
              <option value="">Select customer (optional)</option>
              {customers.map((c) => <option key={c.id} value={c.id}>{c.full_name}</option>)}
            </select>
            <input type="text" required value={itemName} onChange={(e) => setItemName(e.target.value)} placeholder="Equipment / Service *" className="rounded-sm border border-white/15 bg-graphite-950 px-3 py-2 text-xs text-white" />
            <input type="number" min="1" value={itemQty} onChange={(e) => setItemQty(e.target.value)} placeholder="Qty" className="rounded-sm border border-white/15 bg-graphite-950 px-3 py-2 text-xs text-white" />
            <input type="number" min="0" value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} placeholder="Unit price (NGN)" className="rounded-sm border border-white/15 bg-graphite-950 px-3 py-2 text-xs text-white" />
            <input type="number" min="0" value={deliveryCharge} onChange={(e) => setDeliveryCharge(e.target.value)} placeholder="Delivery (NGN)" className="rounded-sm border border-white/15 bg-graphite-950 px-3 py-2 text-xs text-white" />
            <input type="number" min="0" value={installCharge} onChange={(e) => setInstallCharge(e.target.value)} placeholder="Installation (NGN)" className="rounded-sm border border-white/15 bg-graphite-950 px-3 py-2 text-xs text-white" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input type="number" min="1" value={validityDays} onChange={(e) => setValidityDays(e.target.value)} placeholder="Validity (days)" className="rounded-sm border border-white/15 bg-graphite-950 px-3 py-2 text-xs text-white" />
            <input type="text" value={terms} onChange={(e) => setTerms(e.target.value)} placeholder="Terms & conditions" className="rounded-sm border border-white/15 bg-graphite-950 px-3 py-2 text-xs text-white" />
          </div>
          <div className="flex items-center justify-between pt-2">
            <p className="font-mono text-sm font-bold text-teal-300">Total: {formatNaira(computedTotal)}</p>
            <button type="submit" disabled={saving} className="rounded-sm bg-teal-500 px-4 py-2 text-xs font-semibold text-white">
              {saving ? 'Saving…' : 'Save Quotation'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-charcoal-400">Loading quotations…</p>
      ) : quotes.length === 0 ? (
        <div className="rounded-sm border border-dashed border-white/15 bg-graphite-900/60 p-12 text-center">
          <FileSpreadsheet className="mx-auto h-9 w-9 text-charcoal-400" aria-hidden="true" />
          <h2 className="mt-4 font-display text-xl font-bold !text-white">No quotations created yet</h2>
        </div>
      ) : (
        <>
          {/* Mobile card view */}
          <div className="space-y-3 sm:hidden">
            {quotes.map((q) => (
              <div key={q.id} className="rounded-sm border border-white/10 bg-graphite-900/90 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs text-teal-300">{q.quote_number}</p>
                    <p className="mt-1 font-display text-sm font-bold text-white">
                      {q.customers?.full_name ?? 'Customer'}
                    </p>
                  </div>
                  <p className="font-mono text-xs font-semibold text-white">
                    {formatNaira(Number(q.total_amount_ngn || 0))}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between gap-3 border-t border-white/10 pt-3">
                  <span className="text-xs text-charcoal-300">Valid {q.validity_days} days</span>
                  <select
                    value={q.status}
                    onChange={(e) => void updateStatus(q.id, e.target.value as DbQuotation['status'])}
                    aria-label={`Status for ${q.quote_number}`}
                    className="min-h-[44px] rounded-sm border border-white/15 bg-graphite-950 px-3 py-2 text-xs text-white"
                  >
                    {QUOTE_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop table view */}
          <div className="hidden overflow-x-auto rounded-sm border border-white/10 bg-graphite-900/90 sm:block">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 bg-graphite-950 font-mono text-[0.58rem] uppercase text-charcoal-400">
                <tr>
                  <th className="px-4 py-3">Quote #</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Validity</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {quotes.map((q) => (
                  <tr key={q.id} className="hover:bg-white/5">
                    <td className="px-4 py-3 font-mono text-teal-300">{q.quote_number}</td>
                    <td className="px-4 py-3 text-white">{q.customers?.full_name ?? 'Customer'}</td>
                    <td className="px-4 py-3 font-mono text-white">{formatNaira(Number(q.total_amount_ngn || 0))}</td>
                    <td className="px-4 py-3 text-charcoal-300">{q.validity_days} days</td>
                    <td className="px-4 py-3">
                      <select
                        value={q.status}
                        onChange={(e) => void updateStatus(q.id, e.target.value as DbQuotation['status'])}
                        className="rounded-sm border border-white/15 bg-graphite-950 px-2.5 py-1 text-xs text-white"
                      >
                        {QUOTE_STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </AdminLayout>
  );
}

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Bot, Mail, MessageCircle, Plus, Users } from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { supabase } from '@/lib/supabase';
import { formatNaira } from '@/lib/format';
import { whatsappLink } from '@/lib/whatsapp';
import type { DbCustomer } from '@/services/adminApi';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

const CUSTOMER_CATEGORIES = [
  'Oil and gas',
  'Construction',
  'Manufacturing and factories',
  'Hotels and commercial buildings',
  'Small businesses',
  'Individuals',
  'Government agencies',
];

export default function AdminCustomers() {
  useDocumentTitle('Customers & CRM — HYCOTEX Admin');
  const [customers, setCustomers] = useState<DbCustomer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState<DbCustomer | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [aiDraft, setAiDraft] = useState('');
  const [history, setHistory] = useState<{
    enquiries: { id: string; status: string; created_at: string }[];
    quotations: { id: string; quote_number: string; total_amount_ngn: number; status: string }[];
    orders: { id: string; order_number: string; total_amount_ngn: number; status: string }[];
    comms: { id: string; channel: string; message_summary: string; created_at: string }[];
  }>({ enquiries: [], quotations: [], orders: [], comms: [] });

  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState(CUSTOMER_CATEGORIES[0]);

  const load = async () => {
    if (!supabase) return;
    setLoading(true);
    const { data, error: loadError } = await supabase.from('customers').select('*').order('created_at', { ascending: false });
    if (loadError) setError(loadError.message);
    setCustomers((data as DbCustomer[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, []);

  const selectCustomer = async (c: DbCustomer) => {
    setSelected(c);
    setNotesDraft(c.notes ?? '');
    setAiDraft(
      `Hello ${c.full_name}, thank you for contacting HYCOTEX Nigeria Limited. Following up on your equipment requirement — please let us know if you would like an updated quotation or technical specification.`,
    );
    if (!supabase) return;
    const [enq, quo, ord, com] = await Promise.all([
      supabase.from('enquiries').select('id, status, created_at').eq('customer_id', c.id).order('created_at', { ascending: false }),
      supabase.from('quotations').select('id, quote_number, total_amount_ngn, status').eq('customer_id', c.id).order('created_at', { ascending: false }),
      supabase.from('orders').select('id, order_number, total_amount_ngn, status').eq('customer_id', c.id).order('created_at', { ascending: false }),
      supabase.from('customer_communications').select('id, channel, message_summary, created_at').eq('customer_id', c.id).order('created_at', { ascending: false }),
    ]);
    setHistory({
      enquiries: (enq.data as typeof history.enquiries) ?? [],
      quotations: (quo.data as typeof history.quotations) ?? [],
      orders: (ord.data as typeof history.orders) ?? [],
      comms: (com.data as typeof history.comms) ?? [],
    });
  };

  const saveNotes = async () => {
    if (!supabase || !selected) return;
    const { error: saveError } = await supabase.from('customers').update({ notes: notesDraft }).eq('id', selected.id);
    if (saveError) {
      setError(saveError.message);
      return;
    }
    setError('');
    setCustomers((prev) => prev.map((c) => (c.id === selected.id ? { ...c, notes: notesDraft } : c)));
    setSelected((prev) => (prev ? { ...prev, notes: notesDraft } : null));
  };

  const logCommunication = async (channel: 'WhatsApp' | 'Email') => {
    if (!supabase || !selected || !aiDraft.trim()) return;
    const { error: logError } = await supabase.from('customer_communications').insert({
      customer_id: selected.id,
      channel,
      direction: 'Outbound',
      message_summary: aiDraft.trim(),
    });
    if (logError) {
      setError(logError.message);
      return;
    }
    setError('');
    void selectCustomer(selected);
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || !fullName.trim()) return;
    setError('');
    const { error: insertError } = await supabase.from('customers').insert({
      full_name: fullName.trim(),
      company_name: companyName.trim() || null,
      email: email.trim() || null,
      phone: phone.trim() || null,
      category,
    });
    if (insertError) {
      setError(insertError.message);
      return;
    }
    setFullName('');
    setCompanyName('');
    setEmail('');
    setPhone('');
    setShowForm(false);
    await load();
  };

  return (
    <AdminLayout title="Customer CRM" subtitle="Profiles, enquiry/quotation/order history, notes, and approved follow-ups">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-charcoal-400">{customers.length} customer record(s)</p>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-2 rounded-sm bg-teal-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-400"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          {showForm ? 'Close' : 'Add Customer'}
        </button>
      </div>

      {error && (
        <div className="mt-4 rounded-sm border border-ember-400/40 bg-ember-500/10 p-3 text-xs text-ember-200">
          {error}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleCreate} className="mt-4 grid gap-3 rounded-sm border border-white/10 bg-graphite-900/90 p-5 sm:grid-cols-2">
          <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Full name *" className="rounded-sm border border-white/15 bg-graphite-950 px-3 py-2 text-xs text-white" />
          <input type="text" value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Company name" className="rounded-sm border border-white/15 bg-graphite-950 px-3 py-2 text-xs text-white" />
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="rounded-sm border border-white/15 bg-graphite-950 px-3 py-2 text-xs text-white" />
          <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" className="rounded-sm border border-white/15 bg-graphite-950 px-3 py-2 text-xs text-white" />
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-sm border border-white/15 bg-graphite-950 px-3 py-2 text-xs text-white">
            {CUSTOMER_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <button type="submit" className="rounded-sm bg-teal-500 px-4 py-2 text-xs font-semibold text-white">Save Customer</button>
        </form>
      )}

      {loading ? (
        <p className="mt-6 text-sm text-charcoal-400">Loading customers…</p>
      ) : customers.length === 0 ? (
        <div className="mt-6 rounded-sm border border-dashed border-white/15 bg-graphite-900/60 p-12 text-center">
          <Users className="mx-auto h-9 w-9 text-charcoal-400" aria-hidden="true" />
          <h2 className="mt-4 font-display text-xl font-bold !text-white">No customer records stored yet</h2>
        </div>
      ) : (
        <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          <div className="overflow-x-auto rounded-sm border border-white/10 bg-graphite-900/90">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 bg-graphite-950 font-mono text-[0.58rem] uppercase text-charcoal-400">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Category</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {customers.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => void selectCustomer(c)}
                    className={`cursor-pointer hover:bg-white/5 ${selected?.id === c.id ? 'bg-teal-500/10' : ''}`}
                  >
                    <td className="px-4 py-3">
                      <p className="font-semibold text-white">{c.full_name}</p>
                      <p className="text-charcoal-400">{c.company_name || c.email || c.phone || '—'}</p>
                    </td>
                    <td className="px-4 py-3 text-teal-300">{c.category ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {selected ? (
            <div className="space-y-4 rounded-sm border border-white/10 bg-graphite-900/90 p-5">
              <div>
                <h2 className="font-display text-lg font-bold !text-white">{selected.full_name}</h2>
                <p className="text-xs text-charcoal-300">
                  {[selected.company_name, selected.email, selected.phone, selected.location].filter(Boolean).join(' · ')}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-sm border border-white/10 bg-graphite-950 p-2.5">
                  <p className="font-mono text-base font-bold text-white">{history.enquiries.length}</p>
                  <p className="text-charcoal-400">Enquiries</p>
                </div>
                <div className="rounded-sm border border-white/10 bg-graphite-950 p-2.5">
                  <p className="font-mono text-base font-bold text-white">{history.quotations.length}</p>
                  <p className="text-charcoal-400">Quotations</p>
                </div>
                <div className="rounded-sm border border-white/10 bg-graphite-950 p-2.5">
                  <p className="font-mono text-base font-bold text-white">{history.orders.length}</p>
                  <p className="text-charcoal-400">Orders</p>
                </div>
              </div>

              <div>
                <label className="block font-mono text-[0.58rem] uppercase text-charcoal-400">Customer Notes</label>
                <textarea
                  rows={2}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  className="mt-1 w-full rounded-sm border border-white/15 bg-graphite-950 px-3 py-2 text-xs text-white"
                />
                <button type="button" onClick={() => void saveNotes()} className="mt-1.5 rounded-sm bg-teal-500 px-3 py-1 text-xs font-semibold text-white">
                  Save Notes
                </button>
              </div>

              <div className="border-t border-white/10 pt-4">
                <p className="flex items-center gap-1.5 font-mono text-[0.58rem] uppercase text-teal-300">
                  <Bot className="h-3.5 w-3.5" aria-hidden="true" /> AI Sales Assistant Draft (Requires Approval)
                </p>
                <textarea
                  rows={3}
                  value={aiDraft}
                  onChange={(e) => setAiDraft(e.target.value)}
                  className="mt-1.5 w-full rounded-sm border border-white/15 bg-graphite-950 px-3 py-2 text-xs text-white"
                />
                <div className="mt-2 flex flex-wrap gap-2">
                  <a
                    href={whatsappLink(aiDraft)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => void logCommunication('WhatsApp')}
                    className="inline-flex items-center gap-1.5 rounded-sm bg-teal-500 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" /> Approve &amp; Open WhatsApp
                  </a>
                  {selected.email && (
                    <a
                      href={`mailto:${selected.email}?subject=${encodeURIComponent('HYCOTEX Follow-up')}&body=${encodeURIComponent(aiDraft)}`}
                      onClick={() => void logCommunication('Email')}
                      className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" /> Approve &amp; Open Email
                    </a>
                  )}
                </div>
              </div>

              {history.orders.length > 0 && (
                <div className="border-t border-white/10 pt-3 text-xs">
                  <p className="font-mono text-[0.58rem] uppercase text-charcoal-400">Order History</p>
                  <ul className="mt-1.5 space-y-1">
                    {history.orders.map((o) => (
                      <li key={o.id} className="flex justify-between text-charcoal-200">
                        <span>{o.order_number} ({o.status})</span>
                        <span className="font-mono">{formatNaira(Number(o.total_amount_ngn || 0))}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-sm border border-dashed border-white/15 bg-graphite-900/60 p-8 text-center text-xs text-charcoal-400">
              Select a customer to view their CRM profile, history, and follow-up assistant.
            </div>
          )}
        </div>
      )}
    </AdminLayout>
  );
}

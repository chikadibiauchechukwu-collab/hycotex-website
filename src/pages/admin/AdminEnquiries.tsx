import { useEffect, useMemo, useState } from 'react';
import { ClipboardList, MessageCircle, Search, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { supabase } from '@/lib/supabase';
import { enquiryReference } from '@/lib/enquiryMessage';
import type { DbEnquiry, DbProfile } from '@/services/adminApi';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

const STATUSES = ['New', 'Contacted', 'Under Review', 'Quotation Prepared', 'Awaiting Customer', 'Converted', 'Declined'];

const FOLLOW_UP_OPTIONS = ['Not contacted', 'Contacted', 'Customer replied', 'Closed'] as const;

const SOURCE_LABELS: Record<string, string> = {
  'contact-page': 'Contact form',
  'quotation-page': 'Request a quote',
  'product-enquiry': 'Product enquiry',
  'equipment-advisor': 'Equipment advisor',
  website: 'Website',
};

/** Build a wa.me link that opens a chat with the customer. */
function customerWhatsAppHref(enquiry: DbEnquiry): string | null {
  const digits = enquiry.phone.replace(/\D/g, '');
  if (digits.length < 7) return null;
  const international =
    digits.length === 11 && digits.startsWith('0')
      ? `234${digits.slice(1)}`
      : digits.length === 10 && /^[789]/.test(digits)
        ? `234${digits}`
        : digits;
  const reference = enquiry.reference || enquiryReference(enquiry.id);
  const message = [
    `Hello ${enquiry.full_name},`,
    reference ? `This is HYCOTEX following up on your enquiry ${reference}.` : 'This is HYCOTEX following up on your enquiry.',
    'How can we help?',
  ].join(' ');
  return `https://wa.me/${international}?text=${encodeURIComponent(message)}`;
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' });
}

export default function AdminEnquiries() {
  useDocumentTitle('Enquiries — HYCOTEX Admin');
  const { user } = useAdminAuth();
  const [enquiries, setEnquiries] = useState<DbEnquiry[]>([]);
  const [profiles, setProfiles] = useState<DbProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const load = async () => {
    if (!supabase) return;
    setLoading(true);
    const [enqRes, profRes] = await Promise.all([
      supabase
        .from('enquiries')
        .select('*, enquiry_items(id, product_name, category_name, quantity)')
        .order('created_at', { ascending: false }),
      supabase
        .from('profiles')
        .select('id, full_name, email, role, is_active, created_at')
        .eq('is_active', true)
        .order('full_name', { ascending: true }),
    ]);
    if (enqRes.error) setError(enqRes.error.message);
    else setEnquiries((enqRes.data as DbEnquiry[]) ?? []);
    setProfiles((profRes.data as DbProfile[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, []);

  const updateStatus = async (id: string, status: string) => {
    if (!supabase) return;
    const { error: err } = await supabase.from('enquiries').update({ status }).eq('id', id);
    if (err) {
      setError(err.message);
      return;
    }
    setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
  };

  const updateFollowUp = async (id: string, value: string) => {
    if (!supabase) return;
    const { error: err } = await supabase.from('enquiries').update({ whatsapp_follow_up: value }).eq('id', id);
    if (err) {
      setError(
        `${err.message} — run supabase/migrations/007_enquiry_reference_whatsapp_and_abuse_guard.sql to enable WhatsApp follow-up tracking.`,
      );
      return;
    }
    setError('');
    setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, whatsapp_follow_up: value } : e)));
  };

  const updateAssignment = async (id: string, assignedTo: string) => {
    if (!supabase) return;
    const value = assignedTo || null;
    const { error: err } = await supabase.from('enquiries').update({ assigned_to: value }).eq('id', id);
    if (err) {
      setError(err.message);
      return;
    }
    setError('');
    setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, assigned_to: value } : e)));
  };

  const deleteEnquiry = async (enq: DbEnquiry) => {
    if (!supabase) return;
    const reference = enq.reference || enquiryReference(enq.id);
    if (!window.confirm(`Delete enquiry ${reference} from ${enq.full_name}? This cannot be undone.`)) {
      return;
    }
    const { error: err } = await supabase.from('enquiries').delete().eq('id', enq.id);
    if (err) {
      setError(err.message);
      return;
    }
    setError('');
    setEnquiries((prev) => prev.filter((e) => e.id !== enq.id));
  };

  const canDelete = user?.role === 'owner' || user?.role === 'admin';

  const followUpReady = enquiries.some((e) => typeof e.whatsapp_follow_up === 'string');

  const filteredEnquiries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enquiries.filter((e) => {
      if (statusFilter !== 'ALL' && e.status !== statusFilter) return false;
      if (!q) return true;
      const ref = (e.reference || enquiryReference(e.id)).toLowerCase();
      return `${ref} ${e.full_name} ${e.company_name ?? ''} ${e.phone} ${e.email ?? ''} ${e.delivery_location}`
        .toLowerCase()
        .includes(q);
    });
  }, [enquiries, query, statusFilter]);

  return (
    <AdminLayout title="Enquiry Management" subtitle="View, assign, and update customer equipment enquiries">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, phone, reference…"
            aria-label="Search enquiries"
            className="min-h-[44px] w-full rounded-sm border border-white/15 bg-graphite-900 py-2 pl-9 pr-3 text-sm text-white placeholder:text-charcoal-500 focus:border-teal-400 focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setStatusFilter('ALL')}
          className={`min-h-[36px] rounded-sm border px-3 py-1.5 font-mono text-[0.58rem] uppercase tracking-[0.14em] transition-colors ${
            statusFilter === 'ALL'
              ? 'border-teal-400 bg-teal-500/20 text-white'
              : 'border-white/15 bg-graphite-900 text-charcoal-300 hover:border-white/30'
          }`}
        >
          All: {enquiries.length}
        </button>
        {STATUSES.map((status) => {
          const count = enquiries.filter((e) => e.status === status).length;
          const active = statusFilter === status;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(active ? 'ALL' : status)}
              className={`min-h-[36px] rounded-sm border px-3 py-1.5 font-mono text-[0.58rem] uppercase tracking-[0.14em] transition-colors ${
                active
                  ? 'border-teal-400 bg-teal-500/20 text-white'
                  : 'border-white/15 bg-graphite-900 text-charcoal-300 hover:border-white/30'
              }`}
            >
              {status}: {count}
            </button>
          );
        })}
      </div>

      {!followUpReady && enquiries.length > 0 && (
        <p className="mt-4 rounded-sm border border-white/10 bg-graphite-900/60 p-3 text-xs leading-relaxed text-charcoal-300">
          WhatsApp follow-up tracking is not enabled yet. Apply migration 007 to record whether the team has
          contacted each customer.
        </p>
      )}

      {error && (
        <div className="mt-4 rounded-sm border border-ember-400/40 bg-ember-500/10 p-3 text-xs text-ember-200">
          {error}
        </div>
      )}

      {loading ? (
        <p className="mt-6 text-sm text-charcoal-400">Loading enquiries…</p>
      ) : filteredEnquiries.length === 0 ? (
        <div className="mt-6 rounded-sm border border-dashed border-white/15 bg-graphite-900/60 p-8 text-center sm:p-12">
          <ClipboardList className="mx-auto h-9 w-9 text-charcoal-400" aria-hidden="true" />
          <h2 className="mt-4 font-display text-xl font-bold !text-white">
            {enquiries.length === 0 ? 'No enquiries recorded yet' : 'No matching enquiries'}
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-charcoal-300">
            {enquiries.length === 0
              ? 'Enquiries submitted from /enquiry, /contact or the equipment advisor will appear here automatically.'
              : 'Try clearing the search query or selecting a different status filter.'}
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {filteredEnquiries.map((enq) => {
            const reference = enq.reference || enquiryReference(enq.id);
            const customerChat = customerWhatsAppHref(enq);
            return (
              <div key={enq.id} className="rounded-sm border border-white/10 bg-graphite-900/90 p-4 sm:p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[0.58rem] uppercase tracking-[0.16em] text-teal-300">
                      {reference || 'Reference pending'}
                    </p>
                    <h2 className="mt-1 font-display text-base font-bold !text-white">
                      {enq.full_name} {enq.company_name ? `— ${enq.company_name}` : ''}
                    </h2>
                    <p className="mt-1 break-words text-xs text-charcoal-300">
                      {[enq.email, enq.phone, enq.delivery_location].filter(Boolean).join(' · ')} ({enq.preferred_contact})
                    </p>
                    <p className="mt-1 text-[0.65rem] text-charcoal-400">
                      {formatDate(enq.created_at)}
                      {enq.source ? ` · ${SOURCE_LABELS[enq.source] ?? enq.source}` : ''}
                    </p>
                    {enq.additional_requirements && (
                      <p className="mt-2 whitespace-pre-line text-xs text-charcoal-300">{enq.additional_requirements}</p>
                    )}
                  </div>

                  <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:items-end">
                    <label className="flex w-full flex-col gap-1 text-[0.6rem] uppercase tracking-[0.14em] text-charcoal-400 sm:w-auto sm:flex-row sm:items-center sm:gap-2">
                      Status
                      <select
                        value={enq.status}
                        onChange={(e) => void updateStatus(enq.id, e.target.value)}
                        aria-label={`Status for ${enq.full_name}`}
                        className="min-h-[44px] w-full rounded-sm border border-white/15 bg-graphite-950 px-3 py-2 text-xs font-semibold normal-case tracking-normal text-white focus:border-teal-400 focus:outline-none sm:min-h-[36px] sm:w-auto sm:py-1.5"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </label>

                    {typeof enq.whatsapp_follow_up === 'string' ? (
                      <label className="flex w-full flex-col gap-1 text-[0.6rem] uppercase tracking-[0.14em] text-charcoal-400 sm:w-auto sm:flex-row sm:items-center sm:gap-2">
                        WhatsApp
                        <select
                          value={enq.whatsapp_follow_up || 'Not contacted'}
                          onChange={(e) => void updateFollowUp(enq.id, e.target.value)}
                          aria-label={`WhatsApp follow-up for ${enq.full_name}`}
                          className="min-h-[44px] w-full rounded-sm border border-white/15 bg-graphite-950 px-3 py-2 text-xs font-semibold normal-case tracking-normal text-white focus:border-teal-400 focus:outline-none sm:min-h-[36px] sm:w-auto sm:py-1.5"
                        >
                          {FOLLOW_UP_OPTIONS.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      </label>
                    ) : (
                      <span className="rounded-sm border border-white/10 bg-graphite-950 px-2.5 py-1.5 font-mono text-[0.55rem] uppercase tracking-[0.12em] text-charcoal-400">
                        WhatsApp follow-up: migration 007
                      </span>
                    )}

                    <label className="flex w-full flex-col gap-1 text-[0.6rem] uppercase tracking-[0.14em] text-charcoal-400 sm:w-auto sm:flex-row sm:items-center sm:gap-2">
                      Assigned
                      <select
                        value={enq.assigned_to ?? ''}
                        onChange={(e) => void updateAssignment(enq.id, e.target.value)}
                        aria-label={`Assignee for ${enq.full_name}`}
                        className="min-h-[44px] w-full rounded-sm border border-white/15 bg-graphite-950 px-3 py-2 text-xs font-semibold normal-case tracking-normal text-white focus:border-teal-400 focus:outline-none sm:min-h-[36px] sm:w-auto sm:py-1.5"
                      >
                        <option value="">Unassigned</option>
                        {profiles.map((profile) => (
                          <option key={profile.id} value={profile.id}>
                            {profile.full_name || profile.email || profile.id.slice(0, 8)}
                          </option>
                        ))}
                      </select>
                    </label>

                    {customerChat && (
                      <a
                        href={customerChat}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-sm border border-white/15 px-3 py-2 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-teal-300 transition-colors hover:border-teal-400 hover:text-white sm:min-h-[34px] sm:w-auto sm:py-1"
                      >
                        <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" /> Message customer
                      </a>
                    )}

                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => void deleteEnquiry(enq)}
                        className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-sm border border-ember-400/40 px-3 py-2 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ember-300 transition-colors hover:border-ember-400 hover:text-white sm:min-h-[34px] sm:w-auto sm:py-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete
                      </button>
                    )}
                  </div>
                </div>

                {enq.enquiry_items && enq.enquiry_items.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-2 border-t border-white/10 pt-3 text-xs">
                    {enq.enquiry_items.map((item) => (
                      <li
                        key={item.id}
                        className="rounded-sm border border-white/10 bg-graphite-950 px-2.5 py-1 text-charcoal-200"
                      >
                        {item.product_name}
                        {item.category_name ? ` — ${item.category_name}` : ''} × {item.quantity}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      )}
    </AdminLayout>
  );
}

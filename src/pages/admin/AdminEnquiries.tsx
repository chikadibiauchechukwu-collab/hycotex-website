import { useEffect, useState } from 'react';
import { ClipboardList, MessageCircle } from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { supabase } from '@/lib/supabase';
import { enquiryReference } from '@/lib/enquiryMessage';
import type { DbEnquiry } from '@/services/adminApi';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

const STATUSES = ['New', 'Contacted', 'Under Review', 'Quotation Prepared', 'Awaiting Customer', 'Converted', 'Declined'];

const FOLLOW_UP_OPTIONS = ['Not contacted', 'Contacted', 'Customer replied', 'Closed'] as const;

const NOTIFICATION_LABELS: Record<string, string> = {
  sent: 'Email sent',
  failed: 'Email failed',
  not_configured: 'Email not configured',
  pending: 'Email pending',
};

const NOTIFICATION_STYLES: Record<string, string> = {
  sent: 'border-teal-400/30 bg-teal-500/15 text-teal-300',
  failed: 'border-ember-400/40 bg-ember-500/10 text-ember-300',
  not_configured: 'border-white/15 bg-graphite-950 text-charcoal-300',
  pending: 'border-white/15 bg-graphite-950 text-charcoal-400',
};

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
  const [enquiries, setEnquiries] = useState<DbEnquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    if (!supabase) return;
    setLoading(true);
    const { data, error: err } = await supabase
      .from('enquiries')
      .select('*, enquiry_items(id, product_name, category_name, quantity)')
      .order('created_at', { ascending: false });
    if (err) setError(err.message);
    else setEnquiries((data as DbEnquiry[]) ?? []);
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

  const followUpReady = enquiries.some((e) => typeof e.whatsapp_follow_up === 'string');

  return (
    <AdminLayout title="Enquiry Management" subtitle="View, assign, and update customer equipment enquiries">
      <div className="flex flex-wrap gap-2">
        {STATUSES.map((status) => {
          const count = enquiries.filter((e) => e.status === status).length;
          return (
            <span
              key={status}
              className="rounded-sm border border-white/15 bg-graphite-900 px-3 py-1.5 font-mono text-[0.58rem] uppercase tracking-[0.14em] text-charcoal-300"
            >
              {status}: {count}
            </span>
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
      ) : enquiries.length === 0 ? (
        <div className="mt-6 rounded-sm border border-dashed border-white/15 bg-graphite-900/60 p-12 text-center">
          <ClipboardList className="mx-auto h-9 w-9 text-charcoal-400" aria-hidden="true" />
          <h2 className="mt-4 font-display text-xl font-bold !text-white">No enquiries recorded yet</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-charcoal-300">
            Enquiries submitted from <code className="text-teal-300">/enquiry</code>, <code className="text-teal-300">/contact</code> or
            the equipment advisor will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {enquiries.map((enq) => {
            const reference = enq.reference || enquiryReference(enq.id);
            const customerChat = customerWhatsAppHref(enq);
            return (
              <div key={enq.id} className="rounded-sm border border-white/10 bg-graphite-900/90 p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-mono text-[0.58rem] uppercase tracking-[0.16em] text-teal-300">
                      {reference || 'Reference pending'}
                    </p>
                    <h2 className="mt-1 font-display text-base font-bold !text-white">
                      {enq.full_name} {enq.company_name ? `— ${enq.company_name}` : ''}
                    </h2>
                    <p className="mt-1 text-xs text-charcoal-300">
                      {enq.email} · {enq.phone} · {enq.delivery_location} ({enq.preferred_contact})
                    </p>
                    <p className="mt-1 text-[0.65rem] text-charcoal-400">
                      {formatDate(enq.created_at)}
                      {enq.source ? ` · ${SOURCE_LABELS[enq.source] ?? enq.source}` : ''}
                    </p>
                    {enq.additional_requirements && (
                      <p className="mt-2 whitespace-pre-line text-xs text-charcoal-300">{enq.additional_requirements}</p>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <label className="flex items-center gap-2 text-[0.6rem] uppercase tracking-[0.14em] text-charcoal-400">
                      Status
                      <select
                        value={enq.status}
                        onChange={(e) => void updateStatus(enq.id, e.target.value)}
                        aria-label={`Status for ${enq.full_name}`}
                        className="rounded-sm border border-white/15 bg-graphite-950 px-3 py-1.5 text-xs font-semibold normal-case tracking-normal text-white focus:border-teal-400 focus:outline-none"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </label>

                    {typeof enq.whatsapp_follow_up === 'string' ? (
                      <label className="flex items-center gap-2 text-[0.6rem] uppercase tracking-[0.14em] text-charcoal-400">
                        WhatsApp
                        <select
                          value={enq.whatsapp_follow_up || 'Not contacted'}
                          onChange={(e) => void updateFollowUp(enq.id, e.target.value)}
                          aria-label={`WhatsApp follow-up for ${enq.full_name}`}
                          className="rounded-sm border border-white/15 bg-graphite-950 px-3 py-1.5 text-xs font-semibold normal-case tracking-normal text-white focus:border-teal-400 focus:outline-none"
                        >
                          {FOLLOW_UP_OPTIONS.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      </label>
                    ) : (
                      <span className="rounded-sm border border-white/10 bg-graphite-950 px-2.5 py-1 font-mono text-[0.55rem] uppercase tracking-[0.12em] text-charcoal-400">
                        WhatsApp follow-up: migration 007
                      </span>
                    )}

                    {customerChat && (
                      <a
                        href={customerChat}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 px-2.5 py-1 font-mono text-[0.55rem] uppercase tracking-[0.12em] text-teal-300 transition-colors hover:border-teal-400 hover:text-white"
                      >
                        <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" /> Message customer
                      </a>
                    )}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
                  <span
                    className={`rounded-sm border px-2.5 py-1 font-mono text-[0.55rem] uppercase tracking-[0.12em] ${
                      NOTIFICATION_STYLES[enq.notification_status ?? 'pending'] ?? NOTIFICATION_STYLES.pending
                    }`}
                    title={enq.notification_error ?? undefined}
                  >
                    {NOTIFICATION_LABELS[enq.notification_status ?? 'pending'] ?? 'Email pending'}
                  </span>
                  {enq.notification_sent_at && (
                    <span className="text-[0.65rem] text-charcoal-400">
                      Sent {new Date(enq.notification_sent_at).toLocaleString('en-NG')}
                    </span>
                  )}
                  {enq.notification_error && (
                    <span className="w-full text-[0.65rem] leading-relaxed text-ember-300">
                      {enq.notification_error}
                    </span>
                  )}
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

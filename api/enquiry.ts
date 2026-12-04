/**
 * HYCOTEX — server-side enquiry intake and email notification (Vercel / Node).
 *
 * Flow:
 *   1. validate the public enquiry;
 *   2. save it to Supabase FIRST (service-role, server-side only);
 *   3. send a notification to ENQUIRY_TO_EMAIL;
 *   4. record the delivery result on the enquiry row.
 *
 * The enquiry is never discarded because email failed. The Admin Dashboard
 * reads notification_status / notification_error and shows the real result.
 *
 * Required server-side environment variables (NEVER prefix with VITE_):
 *   SUPABASE_URL                  (falls back to VITE_SUPABASE_URL)
 *   SUPABASE_SERVICE_ROLE_KEY     (server only — never exposed to the browser)
 *   ENQUIRY_TO_EMAIL              defaults to hycotexnigerialimited2017@gmail.com
 *   ENQUIRY_FROM_EMAIL            verified sender, e.g. "HYCOTEX <enquiries@hycotex.com>"
 *   RESEND_API_KEY                if using Resend
 *   BREVO_API_KEY                 if using Brevo
 *
 * The customer's email is used as Reply-To, never as the authenticated sender.
 */

import { createClient } from '@supabase/supabase-js';

interface IncomingItem {
  productId?: string;
  name?: string;
  categoryName?: string;
  quantity?: number;
}

interface EnquiryRequest {
  name?: string;
  company?: string;
  email?: string;
  phone?: string;
  state?: string;
  deliveryLocation?: string;
  interest?: string;
  details?: string;
  preferredContact?: string;
  source?: string;
  items?: IncomingItem[];
  estimatedVerifiedTotalNgn?: number;
  /** Hidden anti-bot field. Real browsers leave it empty. */
  hp_field?: string;
}

interface ApiRequest {
  method?: string;
  body?: unknown;
}

interface ApiResponse {
  status: (code: number) => {
    setHeader?: (name: string, value: string) => void;
    json: (body: unknown) => void;
  };
  setHeader?: (name: string, value: string) => void;
}

type EmailStatus = 'sent' | 'failed' | 'not_configured';

const DEFAULT_TO = 'hycotexnigerialimited2017@gmail.com';
const MAX_ITEMS = 50;

function clean(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
}

function cleanHeader(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

/** Must stay in sync with src/lib/enquiryMessage.ts. */
function makeReference(id: string): string {
  const compact = id.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  return compact ? `HYC-ENQ-${compact.slice(0, 8)}` : '';
}

function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function parseFrom(raw: string): { name: string; email: string } {
  const trimmed = raw.trim();
  const match = trimmed.match(/^(.*?)<([^>]+)>$/);
  if (match) {
    return { name: match[1].trim().replace(/^"|"$/g, '') || 'HYCOTEX Website', email: match[2].trim() };
  }
  return { name: 'HYCOTEX Website', email: trimmed };
}

interface NormalisedEnquiry {
  name: string;
  email: string;
  phone: string;
  deliveryLocation: string;
  company: string;
  interest: string;
  details: string;
  preferredContact: string;
  source: string;
  items: { name: string; categoryName: string | null; quantity: number }[];
}

export function buildEmail(
  enquiryId: string,
  payload: NormalisedEnquiry,
): { subject: string; text: string; html: string } {
  const items = payload.items;
  const itemLines = items.map((item, index) => {
    return `${index + 1}. ${item.name}${item.categoryName ? ` — ${item.categoryName}` : ''} × ${item.quantity}`;
  });

  const rows: string[] = [
    `Customer: ${payload.name}`,
    `Email: ${payload.email}`,
    `Phone / WhatsApp: ${payload.phone}`,
    payload.company ? `Company: ${payload.company}` : '',
    `Delivery location: ${payload.deliveryLocation}`,
    payload.preferredContact ? `Preferred contact: ${payload.preferredContact}` : '',
    payload.interest ? `Interest: ${payload.interest}` : '',
    '',
    'Requested equipment:',
    ...(itemLines.length > 0 ? itemLines : ['- Not specified (general enquiry)']),
    '',
    'Additional requirements:',
    payload.details || 'None specified.',
    '',
    `Reference: ${makeReference(enquiryId)}`,
    `Internal id: ${enquiryId}`,
    `Source: ${payload.source || 'website'}`,
  ];

  const text = rows.filter((line) => line !== '').join('\n');

  const htmlRows = rows
    .map((line) => {
      if (line === '') return '<br />';
      return `<div>${escapeHtml(line)}</div>`;
    })
    .join('');

  const itemCount = items.length;
  const itemLabel = itemCount === 0 ? 'general enquiry' : `${itemCount} item${itemCount === 1 ? '' : 's'}`;

  return {
    subject: cleanHeader(`New HYCOTEX enquiry — ${payload.name} (${itemLabel})`),
    text,
    html: `<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;color:#111">${htmlRows}</div>`,
  };
}

export async function sendWithResend(args: {
  apiKey: string;
  from: string;
  to: string;
  replyTo: string;
  subject: string;
  text: string;
  html: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${args.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: args.from,
      to: [args.to],
      reply_to: args.replyTo,
      subject: args.subject,
      text: args.text,
      html: args.html,
    }),
    signal: AbortSignal.timeout(12000),
  });

  const body = (await response.json().catch(() => null)) as { message?: string; name?: string } | null;
  if (!response.ok) {
    return { ok: false, error: `Resend ${response.status}: ${body?.message || body?.name || 'request rejected'}` };
  }
  return { ok: true };
}

export async function sendWithBrevo(args: {
  apiKey: string;
  from: string;
  to: string;
  replyTo: string;
  subject: string;
  text: string;
  html: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const sender = parseFrom(args.from);
  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': args.apiKey,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      sender: { email: sender.email, name: sender.name },
      to: [{ email: args.to }],
      replyTo: { email: args.replyTo },
      subject: args.subject,
      textContent: args.text,
      htmlContent: args.html,
    }),
    signal: AbortSignal.timeout(12000),
  });

  const body = (await response.json().catch(() => null)) as { message?: string; code?: string } | null;
  if (!response.ok) {
    return { ok: false, error: `Brevo ${response.status}: ${body?.message || body?.code || 'request rejected'}` };
  }
  return { ok: true };
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader?.('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    return res.status(405).json({ saved: false, error: 'Method not allowed' });
  }

  let body: EnquiryRequest;
  try {
    body = typeof req.body === 'string' ? (JSON.parse(req.body) as EnquiryRequest) : ((req.body ?? {}) as EnquiryRequest);
  } catch {
    return res.status(400).json({ saved: false, error: 'Invalid JSON body.' });
  }

  // Anti-bot: a real visitor never fills the hidden field.
  if (clean(body.hp_field, 200)) {
    return res.status(400).json({ saved: false, error: 'Submission rejected.' });
  }

  const name = clean(body.name, 200);
  const email = clean(body.email, 320).toLowerCase();
  const phone = clean(body.phone, 40);
  const deliveryLocation = clean(body.deliveryLocation, 300);
  const company = clean(body.company, 200);
  const state = clean(body.state, 100);
  const interest = clean(body.interest, 500);
  const details = clean(body.details, 5000);
  const preferredContactRaw = clean(body.preferredContact, 40);
  const preferredContact =
    preferredContactRaw === 'WhatsApp' || preferredContactRaw === 'Email' || preferredContactRaw === 'Phone call'
      ? preferredContactRaw
      : 'Email';
  const source = clean(body.source, 60) || 'website';

  if (name.length < 2) return res.status(400).json({ saved: false, error: 'A valid name is required.' });
  if (!isEmail(email)) return res.status(400).json({ saved: false, error: 'A valid customer email is required.' });
  if (phone.replace(/\D/g, '').length < 7) {
    return res.status(400).json({ saved: false, error: 'A valid phone number is required.' });
  }

  const location = [deliveryLocation, state].filter(Boolean).join(', ');
  if (location.length < 3) {
    return res.status(400).json({ saved: false, error: 'A delivery location is required.' });
  }

  const emailItems: NormalisedEnquiry['items'] = Array.isArray(body.items)
    ? body.items.slice(0, MAX_ITEMS).map((item) => ({
        name: clean(item?.name, 200) || 'Equipment',
        categoryName: clean(item?.categoryName, 120) || null,
        quantity: Math.max(1, Math.min(100000, Number(item?.quantity) || 1)),
      }))
    : [];

  const dbItems = emailItems.map((item) => ({
    product_name: item.name,
    category_name: item.categoryName,
    quantity: item.quantity,
  }));

  const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

  if (!supabaseUrl || !serviceKey) {
    return res.status(503).json({
      saved: false,
      error: 'The enquiry service is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY on the server.',
    });
  }

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // 1. Persist first. The RPC inserts the enquiry and its items atomically.
  const { data: enquiryId, error: insertError } = await admin.rpc('submit_public_enquiry', {
    p_full_name: name,
    p_email: email,
    p_phone: phone,
    p_delivery_location: location,
    p_company_name: company || null,
    p_preferred_contact: preferredContact,
    p_additional_requirements: [interest ? `Interest: ${interest}` : '', details].filter(Boolean).join('\n\n') || null,
    p_items: dbItems,
  });

  if (insertError || !enquiryId) {
    return res.status(500).json({
      saved: false,
      error: `The enquiry could not be saved: ${insertError?.message || 'unknown database error'}`,
    });
  }

  const id = String(enquiryId);
  const reference = makeReference(id);
  const to = (process.env.ENQUIRY_TO_EMAIL || DEFAULT_TO).trim();
  const from = (process.env.ENQUIRY_FROM_EMAIL || '').trim();
  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  const brevoKey = (process.env.BREVO_API_KEY || '').trim();

  let emailStatus: EmailStatus;
  let emailError: string | null = null;
  let providerMessage: string | null = null;

  if (!from || (!resendKey && !brevoKey)) {
    emailStatus = 'not_configured';
    emailError =
      'Email notification is not configured. Set ENQUIRY_FROM_EMAIL plus RESEND_API_KEY or BREVO_API_KEY on the server.';
  } else {
    const mail = buildEmail(id, {
      name,
      email,
      phone,
      deliveryLocation: location,
      company,
      interest,
      details,
      preferredContact,
      source,
      items: emailItems,
    });

    try {
      const result = resendKey
        ? await sendWithResend({
            apiKey: resendKey,
            from,
            to,
            replyTo: email,
            subject: mail.subject,
            text: mail.text,
            html: mail.html,
          })
        : await sendWithBrevo({
            apiKey: brevoKey,
            from,
            to,
            replyTo: email,
            subject: mail.subject,
            text: mail.text,
            html: mail.html,
          });

      if (result.ok) {
        emailStatus = 'sent';
      } else {
        emailStatus = 'failed';
        emailError = result.error;
        providerMessage = result.error;
      }
    } catch (error) {
      emailStatus = 'failed';
      emailError =
        error instanceof Error && error.name === 'TimeoutError'
          ? 'The email provider timed out.'
          : error instanceof Error
            ? error.message
            : 'The email provider could not be reached.';
      providerMessage = emailError;
    }
  }

  // 2. Record the result on the saved enquiry. If this update fails we still
  //    return the enquiry id, because the enquiry itself is safely stored.
  const now = new Date().toISOString();
  await admin
    .from('enquiries')
    .update({
      notification_status: emailStatus,
      notification_error: emailError,
      notification_attempted_at: now,
      notification_sent_at: emailStatus === 'sent' ? now : null,
    })
    .eq('id', id);

  return res.status(200).json({
    saved: true,
    id,
    reference,
    emailStatus,
    // Never expose provider credentials; this is a safe, human-readable reason.
    emailError:
      emailStatus === 'sent'
        ? null
        : emailStatus === 'not_configured'
          ? 'Email notifications are not configured yet.'
          : 'The notification email could not be delivered.',
    providerMessage: providerMessage && process.env.ENQUIRY_DEBUG === 'true' ? providerMessage : undefined,
  });
}

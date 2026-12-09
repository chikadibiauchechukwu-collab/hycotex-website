/**
 * Serverless WhatsApp notification for saved enquiries (Vercel).
 *
 * Two providers can deliver to the business's normal WhatsApp number:
 *
 *   Provider A — official WhatsApp Business Cloud API (Meta, recommended for
 *   production). The browser cannot call Meta directly because the access
 *   token must stay server-side.
 *     WHATSAPP_CLOUD_TOKEN       Permanent access token.
 *     WHATSAPP_PHONE_NUMBER_ID  Sender phone-number ID from Meta.
 *     WHATSAPP_TEMPLATE_NAME    Optional approved utility template name.
 *     WHATSAPP_TEMPLATE_LANG    Template language code. Default en_US.
 *     WHATSAPP_API_VERSION      Graph API version. Default v22.0.
 *
 *   Provider B — CallMeBot relay into a verified NORMAL WhatsApp number (no
 *   Meta setup; testing / low volume; rate-limited; not an official business
 *   API; CallMeBot's own terms apply).
 *     CALLMEBOT_API_KEY         API key obtained by opting in with CallMeBot.
 *
 *   Shared server-only environment (never prefix with VITE_):
 *     WHATSAPP_PROVIDER         Force "meta" or "callmebot". Blank = auto:
 *                               Meta if configured, else CallMeBot, else none.
 *     WHATSAPP_TO_NUMBER        Destination, digits only. Default 2348033387738.
 *
 * The browser saves the enquiry in Supabase first, then posts the saved
 * reference and summary here. This endpoint sends the alert to the business
 * WhatsApp number. It never returns a token and never claims success unless
 * the provider accepted the message.
 *
 * If nothing is configured the endpoint returns
 * `{ sent: false, reason: "not_configured" }` and the site falls back to the
 * pre-filled WhatsApp chat it already opens for the customer.
 *
 * Meta free-form `text` messages are only delivered inside a 24-hour customer
 * service window. For reliable day-to-day alerts, create and approve a utility
 * template named by WHATSAPP_TEMPLATE_NAME with a body like:
 *
 *   New HYCOTEX enquiry {{1}}.
 *   Name: {{2}}
 *   Phone: {{3}}
 *   Summary: {{4}}
 */

interface NotifyRequest {
  reference?: unknown;
  name?: unknown;
  phone?: unknown;
  email?: unknown;
  company?: unknown;
  location?: unknown;
  interest?: unknown;
  details?: unknown;
  items?: unknown;
}

interface NotifyResponse {
  sent: boolean;
  reason?: string;
  error?: string;
}

const REFERENCE_PATTERN = /^HYC-ENQ-[A-Z0-9]{8}$/;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 6;
const DEDUPE_WINDOW_MS = 15 * 60 * 1000;

const hits = new Map<string, number[]>();
const recentReferences = new Map<string, number>();

function text(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, max);
}

function singleLine(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, max);
}

function list(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => singleLine(item, 120))
    .filter(Boolean)
    .slice(0, 20);
}

function allowRequest(ip: string, reference: string): { ok: true; duplicate: boolean } | { ok: false } {
  const now = Date.now();

  const previous = (hits.get(ip) ?? []).filter((at) => now - at < RATE_LIMIT_WINDOW_MS);
  if (previous.length >= RATE_LIMIT_MAX) return { ok: false };
  previous.push(now);
  hits.set(ip, previous);

  const sentAt = recentReferences.get(reference);
  if (sentAt && now - sentAt < DEDUPE_WINDOW_MS) {
    return { ok: true, duplicate: true };
  }
  recentReferences.set(reference, now);

  // Keep the in-memory maps small on a long-lived instance.
  if (hits.size > 500) {
    for (const [key, stamps] of hits) {
      if (stamps.every((at) => now - at > RATE_LIMIT_WINDOW_MS)) hits.delete(key);
    }
  }
  if (recentReferences.size > 500) {
    for (const [key, at] of recentReferences) {
      if (now - at > DEDUPE_WINDOW_MS) recentReferences.delete(key);
    }
  }

  return { ok: true, duplicate: false };
}

function buildTextMessage(body: NotifyRequest): string {
  const reference = singleLine(body.reference, 40);
  const name = singleLine(body.name, 120);
  const phone = singleLine(body.phone, 40);
  const email = singleLine(body.email, 160);
  const company = singleLine(body.company, 160);
  const location = singleLine(body.location, 160);
  const interest = singleLine(body.interest, 240);
  const details = text(body.details, 1200);
  const items = list(body.items);

  const lines = [
    'New HYCOTEX website enquiry',
    `Reference: ${reference}`,
    `Name: ${name}`,
    `Phone: ${phone}`,
    email ? `Email: ${email}` : '',
    company ? `Company: ${company}` : '',
    location ? `Location: ${location}` : '',
    interest ? `Interest: ${interest}` : '',
    items.length > 0 ? `Items:\n${items.map((item) => `- ${item}`).join('\n')}` : '',
    details ? `Details:\n${details}` : '',
  ].filter(Boolean);

  return lines.join('\n').slice(0, 3800);
}

function buildSummary(body: NotifyRequest): string {
  const location = singleLine(body.location, 120);
  const interest = singleLine(body.interest, 180);
  const items = list(body.items);
  const details = singleLine(body.details, 400);

  return [interest, location, items.join(', '), details]
    .filter(Boolean)
    .join(' | ')
    .slice(0, 900);
}

export default async function handler(
  req: {
    method?: string;
    body?: NotifyRequest;
    headers?: Record<string, string | string[] | undefined>;
  },
  res: { status: (code: number) => { json: (body: NotifyResponse) => void } },
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ sent: false, error: 'Method not allowed' });
  }

  const body = req.body ?? {};
  const reference = singleLine(body.reference, 40).toUpperCase();
  const name = singleLine(body.name, 120);
  const phone = singleLine(body.phone, 40);

  if (!REFERENCE_PATTERN.test(reference) || name.length < 2 || phone.replace(/\D/g, '').length < 7) {
    return res.status(400).json({ sent: false, error: 'Invalid enquiry details' });
  }

  // Two ways to reach your normal WhatsApp:
  //   1. "meta"     — official WhatsApp Business Cloud API (recommended for
  //                   production). Requires WHATSAPP_CLOUD_TOKEN +
  //                   WHATSAPP_PHONE_NUMBER_ID and usually a template.
  //   2. "callmebot" — simple free CallMeBot relay into a verified normal
  //                   WhatsApp number. Requires CALLMEBOT_API_KEY obtained by
  //                   opting in with CallMeBot. Not an official business API;
  //                   rate limits apply. Good for testing / low volume.
  // WHATSAPP_PROVIDER can force "meta" or "callmebot"; otherwise Meta is used
  // when configured, then CallMeBot, then nothing.
  const provider = (process.env.WHATSAPP_PROVIDER || '').trim().toLowerCase();
  const token = process.env.WHATSAPP_CLOUD_TOKEN?.trim();
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const callmebotApiKey = process.env.CALLMEBOT_API_KEY?.trim();
  const toDigits = (process.env.WHATSAPP_TO_NUMBER || '2348033387738').replace(/\D/g, '');

  const metaConfigured = Boolean(token && phoneNumberId);
  const callmebotConfigured = Boolean(callmebotApiKey);

  const useCallmebot =
    provider === 'callmebot' ? callmebotConfigured : provider === 'meta' ? false : !metaConfigured && callmebotConfigured;
  const useMeta =
    provider === 'meta' ? metaConfigured : provider === 'callmebot' ? false : metaConfigured;

  if (!toDigits || (!useCallmebot && !useMeta)) {
    return res.status(200).json({ sent: false, reason: 'not_configured' });
  }

  const forwarded = req.headers?.['x-forwarded-for'];
  const ip = (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(',')[0]?.trim() || 'unknown';
  const allowed = allowRequest(ip, reference);
  if (!allowed.ok) {
    return res.status(429).json({ sent: false, error: 'Too many notification requests' });
  }
  if (allowed.duplicate) {
    return res.status(200).json({ sent: true });
  }

  // ---- CallMeBot (normal WhatsApp relay) -----------------------------------
  if (useCallmebot && callmebotApiKey) {
    try {
      const params = new URLSearchParams({
        phone: `+${toDigits}`,
        text: buildTextMessage(body).slice(0, 2000),
        apikey: callmebotApiKey,
      });
      const upstream = await fetch(`https://api.callmebot.com/whatsapp.php?${params.toString()}`, {
        method: 'GET',
      });
      const responseText = (await upstream.text().catch(() => '')).slice(0, 300);
      // CallMeBot can return "ERROR:", provider error pages, or API-key /
      // phone problems with a 2xx status. Only claim success when no known
      // failure marker is present in the plain-text body.
      const plainBody = responseText.replace(/<[^>]*>/g, ' ').toUpperCase();
      const rejectedMarkers = [
        'ERROR:',
        'ERROR -',
        'ERROR!',
        'APIKEY IS INVALID',
        'APIKEY CAN NOT BE EMPTY',
        'APIKEY CANNOT BE EMPTY',
        'INVALID FORMAT',
        'FORMAT IS INCORRECT',
        'PHONE NUMBER FORMAT',
        'NOT ACTIVATED',
        'DISABLED',
      ];
      const providerRejected = rejectedMarkers.some((marker) => plainBody.includes(marker));
      if (!upstream.ok || providerRejected) {
        return res.status(502).json({
          sent: false,
          error: responseText || `CallMeBot returned HTTP ${upstream.status}`,
        });
      }
      return res.status(200).json({ sent: true });
    } catch {
      return res.status(502).json({ sent: false, error: 'Could not reach CallMeBot' });
    }
  }

  // ---- Official WhatsApp Business Cloud API (Meta) -------------------------
  if (!token || !phoneNumberId) {
    return res.status(200).json({ sent: false, reason: 'not_configured' });
  }

  const templateName = process.env.WHATSAPP_TEMPLATE_NAME?.trim();
  const templateLanguage = process.env.WHATSAPP_TEMPLATE_LANG?.trim() || 'en_US';
  const apiVersion = process.env.WHATSAPP_API_VERSION?.trim() || 'v22.0';

  const payload = templateName
    ? {
        messaging_product: 'whatsapp',
        to: toDigits,
        type: 'template',
        template: {
          name: templateName,
          language: { code: templateLanguage },
          components: [
            {
              type: 'body',
              parameters: [
                { type: 'text', text: reference },
                { type: 'text', text: name },
                { type: 'text', text: phone },
                { type: 'text', text: buildSummary(body) || 'Website enquiry' },
              ],
            },
          ],
        },
      }
    : {
        messaging_product: 'whatsapp',
        to: toDigits,
        type: 'text',
        text: { preview_url: false, body: buildTextMessage(body) },
      };

  try {
    const upstream = await fetch(
      `https://graph.facebook.com/${apiVersion}/${encodeURIComponent(phoneNumberId)}/messages`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      },
    );

    let data: { error?: { message?: unknown } } | null = null;
    try {
      data = (await upstream.json()) as { error?: { message?: unknown } };
    } catch {
      data = null;
    }

    if (!upstream.ok) {
      const providerMessage =
        typeof data?.error?.message === 'string'
          ? data.error.message.slice(0, 300)
          : `WhatsApp API returned HTTP ${upstream.status}`;
      return res.status(502).json({ sent: false, error: providerMessage });
    }

    return res.status(200).json({ sent: true });
  } catch {
    return res.status(502).json({ sent: false, error: 'Could not reach the WhatsApp API' });
  }
}

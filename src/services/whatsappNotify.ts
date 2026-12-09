/**
 * Asks the serverless endpoint to deliver a saved enquiry to the business
 * WhatsApp number through the official WhatsApp Cloud API.
 *
 * This is a notification, not a replacement for the saved enquiry: the row is
 * already stored in Supabase before this runs. The endpoint returns an honest
 * status and the UI only claims delivery when Meta accepted the message.
 */

export type WhatsAppNotifyStatus = 'sent' | 'not_configured' | 'failed';

export interface WhatsAppNotifyPayload {
  reference: string;
  name: string;
  phone: string;
  email?: string;
  company?: string;
  location?: string;
  interest?: string;
  details?: string;
  items?: string[];
}

export async function notifyWhatsAppByServer(
  payload: WhatsAppNotifyPayload,
): Promise<WhatsAppNotifyStatus> {
  // The Vite dev server does not run Vercel functions. Skip the request there
  // so the confirmation screen is not cluttered by a false failure.
  if (import.meta.env.DEV) return 'not_configured';

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch('/api/whatsapp-notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const data = (await response.json().catch(() => null)) as {
      sent?: boolean;
      reason?: string;
    } | null;

    if (response.ok && data?.sent) return 'sent';
    if (data?.reason === 'not_configured') return 'not_configured';
    return 'failed';
  } catch {
    return 'failed';
  } finally {
    window.clearTimeout(timeout);
  }
}

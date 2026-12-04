/**
 * Enquiry delivery.
 *
 * Every real submission is POSTed to the HYCOTEX enquiry service
 * (`/api/enquiry` by default), which saves it to Supabase first and then
 * attempts the notification email. The UI only reports what the service
 * actually returned.
 *
 * `VITE_ENQUIRY_ENDPOINT` may override the path for a self-hosted deployment;
 * it must never contain credentials.
 */

import type { EnquiryItemPayload } from '@/types';
import { enquiryReference } from '@/lib/enquiryMessage';

export interface EnquiryPayload {
  name: string;
  company?: string;
  email: string;
  phone: string;
  state: string;
  deliveryLocation: string;
  interest: string;
  details: string;
  preferredContact?: 'WhatsApp' | 'Email' | 'Phone call';
  items?: EnquiryItemPayload[];
  estimatedVerifiedTotalNgn?: number;
  source: 'contact-page' | 'quotation-page' | 'product-enquiry' | 'equipment-advisor';
  /**
   * Hidden anti-bot field. Real visitors never fill it; the server rejects any
   * submission that does. It is deliberately not a required field.
   */
  hp_field?: string;
}

export type EmailNotificationStatus = 'sent' | 'failed' | 'not_configured';

const configuredEndpoint = (import.meta.env.VITE_ENQUIRY_ENDPOINT as string | undefined)?.trim();

/** Same-origin serverless endpoint by default. */
export const enquiryEndpoint = configuredEndpoint || '/api/enquiry';

export type EnquiryResult =
  | {
      ok: true;
      via: 'endpoint';
      id: string | null;
      /** Human-readable reference; derived from the id when the API omits it. */
      reference: string;
      emailStatus: EmailNotificationStatus;
      emailError: string | null;
    }
  | {
      ok: false;
      via: 'endpoint';
      error: string;
      /** True when a direct-to-Supabase fallback can still save the enquiry. */
      retryable: boolean;
    }
  | { ok: false; via: 'unconfigured' };

interface ApiResponseBody {
  saved?: boolean;
  id?: string | null;
  reference?: string | null;
  emailStatus?: EmailNotificationStatus;
  emailError?: string | null;
  error?: string;
}

const TIMEOUT_MS = 20000;

export async function submitEnquiry(payload: EnquiryPayload): Promise<EnquiryResult> {
  if (!enquiryEndpoint) return { ok: false, via: 'unconfigured' };

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(enquiryEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const raw = await response.text();
    let data: ApiResponseBody | null = null;
    try {
      data = raw ? (JSON.parse(raw) as ApiResponseBody) : null;
    } catch {
      // A static host that does not run the API returns index.html here.
      return {
        ok: false,
        via: 'endpoint',
        error: 'The enquiry service is not available on this deployment.',
        retryable: true,
      };
    }

    if (!response.ok || !data || data.saved === false) {
      return {
        ok: false,
        via: 'endpoint',
        error: data?.error || `The enquiry service returned ${response.status}.`,
        retryable: response.status === 404 || response.status === 405 || response.status === 503,
      };
    }

    return {
      ok: true,
      via: 'endpoint',
      id: data.id ?? null,
      reference: data.reference || enquiryReference(data.id),
      emailStatus: data.emailStatus ?? 'not_configured',
      emailError: data.emailError ?? null,
    };
  } catch (error) {
    return {
      ok: false,
      via: 'endpoint',
      error:
        error instanceof DOMException && error.name === 'AbortError'
          ? 'The request timed out. Please try again.'
          : 'The enquiry service could not be reached. Please try again.',
      retryable: true,
    };
  } finally {
    window.clearTimeout(timeout);
  }
}

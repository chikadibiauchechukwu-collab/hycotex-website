import { submitEnquiry } from '@/lib/enquiry';
import type { EmailNotificationStatus, EnquiryPayload } from '@/lib/enquiry';
import { enquiryReference } from '@/lib/enquiryMessage';
import { submitPublicEnquiry } from '@/services/adminApi';

export interface EnquirySubmissionResult {
  saved: boolean;
  id: string | null;
  reference: string | null;
  emailStatus: EmailNotificationStatus | null;
  emailError: string | null;
  error: string | null;
  via: 'api' | 'supabase' | 'none';
}

function joinLocation(payload: EnquiryPayload): string {
  const location = payload.deliveryLocation.trim();
  const state = payload.state.trim();
  if (!state) return location;
  return location.toLowerCase().includes(state.toLowerCase()) ? location : `${location}, ${state}`;
}

/**
 * Save the enquiry and request its notification email.
 *
 * The serverless endpoint does both steps. If it is unavailable (for example
 * `vite dev` does not run `api/` functions), the enquiry is still persisted
 * directly through the existing Supabase RPC so it is not lost; the result then
 * truthfully reports that email notification was not configured.
 */
export async function submitEnquiryToHycotex(payload: EnquiryPayload): Promise<EnquirySubmissionResult> {
  const api = await submitEnquiry(payload);

  if (api.ok) {
    return {
      saved: true,
      id: api.id,
      reference: api.reference || enquiryReference(api.id),
      emailStatus: api.emailStatus,
      emailError: api.emailError,
      error: null,
      via: 'api',
    };
  }

  if (api.via === 'endpoint' && !api.retryable) {
    return {
      saved: false,
      id: null,
      reference: null,
      emailStatus: null,
      emailError: null,
      error: api.error,
      via: 'none',
    };
  }

  // Fallback: persist directly to Supabase. Email notification cannot be sent
  // from the browser and is reported honestly as not configured.
  const fallback = await submitPublicEnquiry({
    fullName: payload.name,
    email: payload.email,
    phone: payload.phone,
    deliveryLocation: joinLocation(payload),
    companyName: payload.company,
    preferredContact: payload.preferredContact ?? 'Email',
    additionalRequirements:
      [payload.interest ? `Interest: ${payload.interest}` : '', payload.details].filter(Boolean).join('\n\n') ||
      undefined,
    items: (payload.items ?? []).map((item) => ({
      product_name: item.name,
      category_name: item.categoryName,
      quantity: item.quantity,
    })),
  });

  if (fallback.error || !fallback.id) {
    return {
      saved: false,
      id: null,
      reference: null,
      emailStatus: null,
      emailError: null,
      error: [api.via === 'endpoint' ? api.error : '', fallback.error ?? ''].filter(Boolean).join(' '),
      via: 'none',
    };
  }

  return {
    saved: true,
    id: fallback.id,
    reference: enquiryReference(fallback.id),
    emailStatus: 'not_configured',
    emailError: 'The email notification service is not available; the enquiry was saved directly to Supabase.',
    error: null,
    via: 'supabase',
  };
}

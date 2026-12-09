import type { EnquiryPayload } from '@/lib/enquiry';
import { enquiryReference } from '@/lib/enquiryMessage';
import { submitPublicEnquiry } from '@/services/adminApi';

export interface EnquirySubmissionResult {
  saved: boolean;
  id: string | null;
  reference: string | null;
  error: string | null;
}

function joinLocation(payload: EnquiryPayload): string {
  const location = payload.deliveryLocation.trim();
  const state = payload.state.trim();
  if (!state) return location;
  return location.toLowerCase().includes(state.toLowerCase()) ? location : `${location}, ${state}`;
}

/**
 * Save an enquiry directly to Supabase through the restricted public RPC.
 *
 * Nothing leaves the browser: no email client, no mailto link and no
 * notification email. The customer receives a reference on screen and the
 * team sees the enquiry in the admin dashboard.
 */
export async function submitEnquiryToHycotex(
  payload: EnquiryPayload,
): Promise<EnquirySubmissionResult> {
  const saved = await submitPublicEnquiry({
    fullName: payload.name,
    email: payload.email,
    phone: payload.phone,
    deliveryLocation: joinLocation(payload),
    companyName: payload.company,
    preferredContact: payload.preferredContact ?? 'WhatsApp',
    additionalRequirements:
      [payload.interest ? `Interest: ${payload.interest}` : '', payload.details]
        .filter(Boolean)
        .join('\n\n') || undefined,
    items: (payload.items ?? []).map((item) => ({
      product_name: item.name,
      category_name: item.categoryName,
      quantity: item.quantity,
    })),
  });

  if (saved.error || !saved.id) {
    return {
      saved: false,
      id: null,
      reference: null,
      error:
        saved.error ||
        'The enquiry could not be saved. Please check your connection and try again.',
    };
  }

  return {
    saved: true,
    id: saved.id,
    reference: enquiryReference(saved.id),
    error: null,
  };
}

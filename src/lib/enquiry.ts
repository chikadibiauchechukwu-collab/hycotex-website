/**
 * Enquiry payload types.
 *
 * Enquiries are saved directly to Supabase through the restricted
 * `submit_public_enquiry` RPC. No email is sent and no external mail client is
 * opened, so the full submission stays on the website.
 */

import type { EnquiryItemPayload } from '@/types';

export type EnquirySource =
  | 'contact-page'
  | 'quotation-page'
  | 'product-enquiry'
  | 'equipment-advisor';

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
  source: EnquirySource;
  /**
   * Hidden anti-bot field. Real visitors never fill it; the database rejects
   * any submission that does. It is deliberately not a required field.
   */
  hp_field?: string;
}

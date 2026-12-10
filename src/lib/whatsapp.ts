import { siteConfig } from '@/config/site';
import type { Product } from '@/types';
import { buildEnquiryWhatsAppMessage } from '@/lib/enquiryMessage';
import type { EnquiryMessageInput } from '@/lib/enquiryMessage';

/** Digits-only WhatsApp Business number from the central site configuration. */
export function getWhatsAppBusinessNumber(): string {
  return siteConfig.contact.whatsappNumber.replace(/\D/g, '');
}

/**
 * Universal WhatsApp link (`wa.me`) that opens the WhatsApp mobile app on
 * phones/tablets and WhatsApp Desktop / WhatsApp Web on desktop browsers.
 */
export function whatsappLink(message: string): string {
  return `https://wa.me/${getWhatsAppBusinessNumber()}?text=${encodeURIComponent(message)}`;
}

/**
 * Direct WhatsApp Web link for desktop/tablet browsers where the visitor
 * prefers WhatsApp Web without installing the desktop app.
 */
export function whatsappWebLink(message: string): string {
  return `https://web.whatsapp.com/send?phone=${getWhatsAppBusinessNumber()}&text=${encodeURIComponent(message)}`;
}

/**
 * Opens WhatsApp with the pre-filled message. Uses a pre-opened popup window
 * when provided (to avoid browser popup blockers after async operations), or
 * opens a new tab directly.
 */
export function openWhatsAppChat(
  message: string,
  preOpenedWindow?: Window | null,
): { appUrl: string; webUrl: string; opened: boolean } {
  const appUrl = whatsappLink(message);
  const webUrl = whatsappWebLink(message);

  if (typeof window === 'undefined') {
    return { appUrl, webUrl, opened: false };
  }

  if (preOpenedWindow && !preOpenedWindow.closed) {
    preOpenedWindow.location.href = appUrl;
    return { appUrl, webUrl, opened: true };
  }

  const win = window.open(appUrl, '_blank', 'noopener,noreferrer');
  return { appUrl, webUrl, opened: Boolean(win) };
}

/** WhatsApp link for a structured enquiry submission. */
export function enquiryWhatsAppLink(input: EnquiryMessageInput): string {
  return whatsappLink(buildEnquiryWhatsAppMessage(input));
}

/**
 * Product enquiry that always includes the product name. SKU/model/brand are
 * included only when verified values are present.
 */
export function productEnquiryLink(
  product: Pick<Product, 'name' | 'sku'> &
    Partial<Pick<Product, 'brand' | 'modelNumber' | 'categoryName' | 'categorySlug' | 'slug'>>,
): string {
  const details = [
    `Hello HYCOTEX, I would like to enquire about:`,
    `*Product:* ${product.name}`,
    product.categoryName
      ? `*Category:* ${product.categoryName}`
      : product.categorySlug
        ? `*Category:* ${product.categorySlug}`
        : '',
    product.brand ? `*Brand:* ${product.brand}` : '',
    product.modelNumber ? `*Model:* ${product.modelNumber}` : '',
    product.sku ? `*SKU:* ${product.sku}` : '',
    product.slug ? `*Reference:* ${product.slug}` : '',
    'Please confirm current price, availability, technical specification and delivery.',
  ]
    .filter(Boolean)
    .join('\n');
  return whatsappLink(details);
}

export const generalEnquiryLink = whatsappLink('Hello HYCOTEX, I would like to make an enquiry.');

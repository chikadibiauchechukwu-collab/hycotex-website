import { siteConfig } from '@/config/site';
import type { Product } from '@/types';
import { buildEnquiryWhatsAppMessage } from '@/lib/enquiryMessage';
import type { EnquiryMessageInput } from '@/lib/enquiryMessage';

export function whatsappLink(message: string): string {
  return `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/** WhatsApp link for an enquiry that has already been saved. */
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
    `Hello HYCOTEX, I would like a quote for:`,
    `Product: ${product.name}`,
    product.categoryName ? `Category: ${product.categoryName}` : product.categorySlug ? `Category: ${product.categorySlug}` : '',
    product.brand ? `Brand: ${product.brand}` : '',
    product.modelNumber ? `Model: ${product.modelNumber}` : '',
    product.sku ? `SKU: ${product.sku}` : '',
    product.slug ? `Reference: ${product.slug}` : '',
    'Please confirm current price, availability, technical specification and delivery.',
  ]
    .filter(Boolean)
    .join('\n');
  return whatsappLink(details);
}

export const generalEnquiryLink = whatsappLink('Hello HYCOTEX, I would like to make an enquiry.');

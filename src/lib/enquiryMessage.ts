/**
 * Pure, dependency-free helpers for enquiry references and WhatsApp hand-off
 * messages. Kept free of `import.meta.env` / React so the same functions can be
 * unit-tested in Node and used on the server.
 */

export interface EnquiryMessageItem {
  name: string;
  quantity: number;
  categoryName?: string | null;
}

export interface EnquiryMessageInput {
  reference?: string;
  name: string;
  phone?: string;
  email?: string;
  company?: string;
  location?: string;
  interest?: string;
  quantity?: string | number;
  items?: EnquiryMessageItem[];
  details?: string;
  /** Human-readable label, e.g. "product enquiry". */
  sourceLabel?: string;
}

/** Stable human reference derived from the saved enquiry UUID. */
export function enquiryReference(id: string | null | undefined): string {
  if (!id) return '';
  const compact = id.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  return compact ? `HYC-ENQ-${compact.slice(0, 8)}` : '';
}

/**
 * Generates a well-formatted WhatsApp enquiry message containing the visitor's
 * submitted details, selected product(s), and enquiry message.
 */
export function buildEnquiryWhatsAppMessage(input: EnquiryMessageInput): string {
  const reference = (input.reference ?? '').trim();
  const lines: string[] = [
    `*HYCOTEX NIGERIA LIMITED — ${input.sourceLabel ? input.sourceLabel.toUpperCase() : 'ENQUIRY'}*${reference ? ` (${reference})` : ''}`,
    '',
    reference
      ? `Hello HYCOTEX, I would like to submit enquiry *${reference}*:`
      : 'Hello HYCOTEX, I would like to make an enquiry:',
    '',
    '*Customer Details:*',
    `• Name: ${input.name.trim() || 'Not provided'}`,
    input.phone?.trim() ? `• WhatsApp / Phone: ${input.phone.trim()}` : '',
    input.email?.trim() ? `• Email: ${input.email.trim()}` : '',
    input.company?.trim() ? `• Company: ${input.company.trim()}` : '',
    input.location?.trim() ? `• Delivery Location: ${input.location.trim()}` : '',
  ];

  const items = input.items ?? [];
  if (items.length > 0) {
    lines.push('', '*Selected Product(s):*');
    for (const [index, item] of items.entries()) {
      const category = item.categoryName ? ` (${item.categoryName})` : '';
      lines.push(`${index + 1}. ${item.name}${category} × ${item.quantity}`);
    }
  } else if (input.interest?.trim()) {
    const qty = input.quantity ? ` (Qty: ${input.quantity})` : '';
    lines.push('', `*Selected Product / Service:* ${input.interest.trim()}${qty}`);
  }

  if (input.details?.trim()) {
    lines.push('', '*Enquiry Message:*', input.details.trim());
  }

  if (reference) {
    lines.push('', `Reference: ${reference}`);
  }

  return lines.filter((line) => line !== '').join('\n');
}

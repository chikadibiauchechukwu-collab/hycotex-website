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
  reference: string;
  name: string;
  phone?: string;
  email?: string;
  location?: string;
  interest?: string;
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
 * WhatsApp message sent to the HYCOTEX team after an enquiry is saved.
 * It always leads with the reference so the team can find the record, then
 * repeats the details the customer entered.
 */
export function buildEnquiryWhatsAppMessage(input: EnquiryMessageInput): string {
  const reference = input.reference.trim();
  const lines: string[] = [
    `HYCOTEX NIGERIA LIMITED — ${input.sourceLabel || 'enquiry'}${reference ? ` ${reference}` : ''}`,
    '',
    reference
      ? `Hello HYCOTEX, I have submitted enquiry ${reference} on your website.`
      : 'Hello HYCOTEX, I have submitted an enquiry on your website.',
    '',
    'Customer details:',
    `- Name: ${input.name.trim() || 'Not provided'}`,
    input.phone ? `- Phone / WhatsApp: ${input.phone.trim()}` : '',
    input.email ? `- Email: ${input.email.trim()}` : '',
    input.location ? `- Delivery location: ${input.location.trim()}` : '',
  ];

  const items = input.items ?? [];
  if (items.length > 0) {
    lines.push('', 'Requested equipment:');
    for (const [index, item] of items.entries()) {
      const category = item.categoryName ? ` — ${item.categoryName}` : '';
      lines.push(`${index + 1}. ${item.name}${category} × ${item.quantity}`);
    }
  } else if (input.interest?.trim()) {
    lines.push('', `Product / service: ${input.interest.trim()}`);
  }

  if (input.details?.trim()) {
    lines.push('', 'Additional requirements:', input.details.trim());
  }

  lines.push(
    '',
    reference ? `Reference: ${reference}` : '',
    'This enquiry has been recorded in the HYCOTEX enquiry system.',
  );

  return lines.filter((line) => line !== '').join('\n');
}

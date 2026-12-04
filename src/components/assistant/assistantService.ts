import { assistantKnowledge } from './assistantKnowledge';
import { EMPTY_ENQUIRY } from './assistantTypes';
import type { AssistantResponse, ChatMessage, EnquiryDraft } from './assistantTypes';
import { listMarketplaceProducts } from '@/services/marketplaceRepository';
import { resolvePricing } from '@/lib/pricing';
import { formatNaira } from '@/lib/format';
import { whatsappLink } from '@/lib/whatsapp';

const AI_ENDPOINT = (import.meta.env.VITE_AI_ENDPOINT as string | undefined)?.trim() || '';

export const isLiveAIConfigured = Boolean(AI_ENDPOINT);

function buildMailtoHandoff(draft: EnquiryDraft): string {
  const to =
    draft.business === 'Letania Nigeria Limited'
      ? assistantKnowledge.contact.ownerEmail
      : assistantKnowledge.contact.generalEmail;
  const subject = encodeURIComponent(
    `Enquiry for ${draft.business || 'HYCOTEX'} — ${draft.interest || 'General'}`,
  );
  const body = encodeURIComponent(
    [
      `Business: ${draft.business || 'HYCOTEX Nigeria Limited'}`,
      `Name: ${draft.name}`,
      `Phone: ${draft.phone}`,
      draft.company ? `Company: ${draft.company}` : '',
      `Product / Service: ${draft.interest}`,
      '',
      draft.details,
    ]
      .filter(Boolean)
      .join('\n'),
  );
  return `mailto:${to}?subject=${subject}&body=${body}`;
}

function buildWhatsAppHandoff(draft: EnquiryDraft): string {
  return whatsappLink(
    [
      `Hello, I would like to make an enquiry for ${draft.business || 'HYCOTEX Nigeria Limited'}.`,
      `Name: ${draft.name}`,
      `Phone: ${draft.phone}`,
      draft.company ? `Company: ${draft.company}` : '',
      `Interest: ${draft.interest}`,
      `Details: ${draft.details}`,
    ]
      .filter(Boolean)
      .join('\n'),
  );
}

function handleEnquiryFlow(input: string, draft: EnquiryDraft): AssistantResponse {
  const trimmed = input.trim();
  const lower = trimmed.toLowerCase();

  if (lower === 'cancel' || lower === 'stop') {
    return {
      content: 'Enquiry cancelled. How else can I assist you today?',
      isDemo: true,
      nextEnquiry: { ...EMPTY_ENQUIRY },
    };
  }

  switch (draft.step) {
    case 'name':
      if (trimmed.length < 2) {
        return { content: 'Please enter your full name (or type "cancel" to stop).', isDemo: true, nextEnquiry: draft };
      }
      return {
        content: `Thank you, ${trimmed}. What is the best phone number to reach you on?`,
        isDemo: true,
        nextEnquiry: { ...draft, name: trimmed, step: 'phone' },
      };

    case 'phone':
      if (trimmed.replace(/\D/g, '').length < 7) {
        return { content: 'Please enter a valid contact phone number.', isDemo: true, nextEnquiry: draft };
      }
      return {
        content: 'What is your company name? (Type "skip" if this is a personal enquiry.)',
        isDemo: true,
        nextEnquiry: { ...draft, phone: trimmed, step: 'company' },
      };

    case 'company':
      return {
        content: 'Which business are you enquiring about — **HYCOTEX Nigeria Limited** or **Letania Nigeria Limited**?',
        isDemo: true,
        nextEnquiry: { ...draft, company: lower === 'skip' ? '' : trimmed, step: 'business' },
      };

    case 'business': {
      const business = lower.includes('letania') ? 'Letania Nigeria Limited' : 'HYCOTEX Nigeria Limited';
      return {
        content: `Got it (${business}). Which product, equipment, or service are you interested in?`,
        isDemo: true,
        nextEnquiry: { ...draft, business, step: 'interest' },
      };
    }

    case 'interest':
      return {
        content: 'Please briefly describe your requirements (e.g. duty, capacity, location, or scope).',
        isDemo: true,
        nextEnquiry: { ...draft, interest: trimmed, step: 'details' },
      };

    case 'details': {
      const updated: EnquiryDraft = { ...draft, details: trimmed, step: 'consent' };
      return {
        content: [
          'Please review your enquiry details:',
          `• **Name:** ${updated.name}`,
          `• **Phone:** ${updated.phone}`,
          updated.company ? `• **Company:** ${updated.company}` : null,
          `• **Business:** ${updated.business}`,
          `• **Interest:** ${updated.interest}`,
          `• **Requirements:** ${updated.details}`,
          '',
          'Do you consent to us using these details to respond to your enquiry? Reply **Yes** to confirm and get your WhatsApp & Email handoff links.',
        ]
          .filter(Boolean)
          .join('\n'),
        isDemo: true,
        nextEnquiry: updated,
      };
    }

    case 'consent':
      if (!['yes', 'y', 'confirm', 'ok', 'sure'].some((w) => lower.includes(w))) {
        return {
          content: 'No problem — your details have not been sent. Type **Yes** to confirm, or **cancel** to discard.',
          isDemo: true,
          nextEnquiry: draft,
        };
      }
      return {
        content:
          'Thank you. Choose your preferred channel below to send this enquiry directly to our team:',
        isDemo: true,
        nextEnquiry: { ...EMPTY_ENQUIRY },
        actions: [
          { label: 'Send via WhatsApp', href: buildWhatsAppHandoff(draft), external: true },
          { label: 'Send via Email', href: buildMailtoHandoff(draft), external: false },
        ],
      };

    default:
      return { content: 'How can I help you today?', isDemo: true, nextEnquiry: { ...EMPTY_ENQUIRY } };
  }
}

function localDemoRespond(
  input: string,
  history: ChatMessage[],
  enquiry: EnquiryDraft,
): AssistantResponse {
  if (enquiry.step !== 'idle') {
    return handleEnquiryFlow(input, enquiry);
  }

  const q = input.toLowerCase();

  if (
    q.includes('quote') ||
    q.includes('quotation') ||
    q.includes('enquir') ||
    q.includes('inquir') ||
    q.includes('request')
  ) {
    return {
      content:
        'I can help you prepare an enquiry or quotation request. To get started, what is your **full name**?',
      isDemo: true,
      nextEnquiry: { ...EMPTY_ENQUIRY, step: 'name' },
    };
  }

  if (q.includes('letania')) {
    return {
      content: `${assistantKnowledge.letania.description}\n\n${assistantKnowledge.letania.verifiedDetailsNote}`,
      isDemo: true,
      actions: [
        { label: 'Email Owner Directly', href: `mailto:${assistantKnowledge.contact.ownerEmail}` },
        { label: 'WhatsApp Team', href: whatsappLink('Hello, I would like to enquire about Letania Nigeria Limited.'), external: true },
      ],
    };
  }

  if (q.includes('owner') || q.includes('hygenius') || q.includes('anyanwu') || q.includes('who owns')) {
    return {
      content: `Both **HYCOTEX Nigeria Limited** and **Letania Nigeria Limited** are owned by **${assistantKnowledge.owner.name}**, operating from the same premises in Port Harcourt.\n\nYou can reach him directly at **${assistantKnowledge.owner.email}**.`,
      isDemo: true,
      actions: [{ label: 'Email Owner', href: `mailto:${assistantKnowledge.owner.email}` }],
    };
  }

  // Catalogue-aware answers: match a specific reference product or category.
  const marketplaceProducts = listMarketplaceProducts();
  const matchedProduct = marketplaceProducts.find(
    (p) => q.includes(p.name.toLowerCase()) || q.includes(p.slug.replace(/-/g, ' ')),
  );
  if (matchedProduct) {
    return {
      content: [
        `**${matchedProduct.name}** — ${matchedProduct.categoryName}.`,
        matchedProduct.description ?? '',
        '',
        'Brand, model, price and availability are **not verified** for this reference listing; the technical team confirms the actual unit before quotation.',
        'Would you like to request a quote for this equipment?',
      ]
        .filter(Boolean)
        .join('\n'),
      isDemo: true,
      actions: [
        { label: 'View Details', href: `/products/${matchedProduct.slug}` },
        { label: 'Request a Quote', href: `/quotation?product=${encodeURIComponent(matchedProduct.slug)}` },
      ],
    };
  }

  const matchedCategory = assistantKnowledge.hycotex.catalogueCategories.find(
    (c) => q.includes(c.name.toLowerCase()) || q.includes(c.name.toLowerCase().replace(/ and /g, ' ')),
  );
  if (matchedCategory) {
    return {
      content: [
        `HYCOTEX sources **${matchedCategory.name}**: ${matchedCategory.summary}`,
        '',
        `Catalogue items:\n• ${matchedCategory.items.map((i) => i.name).join('\n• ')}`,
        '',
        assistantKnowledge.hycotex.catalogueNote,
      ].join('\n'),
      isDemo: true,
      actions: [
        { label: `Browse ${matchedCategory.name}`, href: `/products?category=${encodeURIComponent(matchedCategory.name)}` },
        { label: 'Request a Quote', href: '/quotation' },
      ],
    };
  }

  if (q.includes('pump') || q.includes('centrifugal')) {    return {
      content:
        'Yes — **Centrifugal Pumps** are one of HYCOTEX’s core equipment categories. We scope pumps around your flow, head, fluid, and installation requirements.\n\nWould you like to request a quotation or speak with our technical team?',
      isDemo: true,
    };
  }

  if (q.includes('compare') || q.includes('advisor') || q.includes('recommend')) {
    return {
      content:
        'Our **AI Product & Equipment Advisor** lets you describe your application, compare up to 3 equipment families side by side, and prepare a pre-filled quotation request.',
      isDemo: true,
      actions: [{ label: 'Open Equipment Advisor', href: '/advisor' }],
    };
  }

  if (q.includes('product') || q.includes('equipment') || q.includes('sell') || q.includes('offer')) {
    const approved = marketplaceProducts.filter((p) => resolvePricing(p).kind === 'confirmed');
    const approvedText =
      approved.length > 0
        ? `\n\nConfirmed items (${approved.length}):\n• ${approved
            .slice(0, 5)
            .map((p) => {
              const pricing = resolvePricing(p);
              return pricing.kind === 'confirmed'
                ? `${p.name} — ${formatNaira(pricing.priceNgn)}`
                : `${p.name} — Request Current Price`;
            })
            .join('\n• ')}`
        : '';
    return {
      content: `HYCOTEX supplies industrial equipment across these verified categories:\n• ${assistantKnowledge.hycotex.equipmentCategories.join('\n• ')}\n\nIndustrial catalogue (reference listings — quote per unit):\n• ${assistantKnowledge.hycotex.catalogueCategories.map((c) => c.name).join('\n• ')}${approvedText}\n\nYou can also use our **Equipment Advisor** to compare options side by side, or say **"request a quotation"**.`,
      isDemo: true,
      actions: [{ label: 'Open Equipment Advisor', href: '/advisor' }],
    };
  }

  if (q.includes('contact') || q.includes('email') || q.includes('phone') || q.includes('address') || q.includes('location')) {
    return {
      content: [
        'Here are our verified contact channels:',
        `• **HYCOTEX Email:** ${assistantKnowledge.contact.generalEmail}`,
        `• **Owner Email:** ${assistantKnowledge.contact.ownerEmail}`,
        `• **Telephone / WhatsApp:** ${assistantKnowledge.contact.phoneDisplay}`,
        `• **Shared Location (HYCOTEX & Letania):** ${assistantKnowledge.contact.address}`,
      ].join('\n'),
      isDemo: true,
      actions: [
        { label: 'WhatsApp Team', href: whatsappLink('Hello HYCOTEX team, I have an enquiry.'), external: true },
        { label: 'Email HYCOTEX', href: `mailto:${assistantKnowledge.contact.generalEmail}` },
      ],
    };
  }

  if (q.includes('waterproof') || q.includes('water proof') || q.includes('protective coating') || q.includes('damp')) {
    return {
      content:
        'Yes. HYCOTEX carries out waterproofing and protective works alongside equipment supply and engineering — including work on large concrete decks and slabs. A typical scope covers surface preparation, falls and detailing, the waterproofing system or coating, and inspection before the work is covered up.\n\nSend the deck or slab details and site photographs, and the team will confirm the approach and a written scope. Pricing is quoted per project, not from a list.',
      isDemo: true,
      actions: [{ label: 'Start a waterproofing enquiry', href: '/quotation?service=waterproofing-protective-works' }],
    };
  }

  if (q.includes('hycotex') || q.includes('what do you do') || q.includes('service')) {
    return {
      content: `${assistantKnowledge.hycotex.description}\n\nOur core services include:\n• ${assistantKnowledge.hycotex.serviceNames.join('\n• ')}\n\nHow can we help with your project or equipment requirement?`,
      isDemo: true,
    };
  }

  // Context-aware fallback
  const lastAssistant = [...history].reverse().find((m) => m.role === 'assistant');
  if (lastAssistant && q.length < 25) {
    return {
      content:
        'Could you share a bit more detail? You can ask about **HYCOTEX products**, **Letania Nigeria Limited**, **contact details**, or say **"request a quotation"** to start an enquiry.',
      isDemo: true,
    };
  }

  return {
    content:
      'I can help with verified information about **HYCOTEX Nigeria Limited**, **Letania Nigeria Limited**, **Mr. Hygenius Chidi Anyanwu**, our industrial equipment categories, or starting a **quotation enquiry**.\n\nIf you need specific technical pricing or unconfirmed details, I can connect you directly with our team.',
    isDemo: true,
    actions: [
      { label: 'WhatsApp Team', href: whatsappLink('Hello HYCOTEX team, I have an enquiry.'), external: true },
      { label: 'Email HYCOTEX', href: `mailto:${assistantKnowledge.contact.generalEmail}` },
    ],
  };
}

/**
 * Phase A + Phase B assistant service.
 * Uses VITE_AI_ENDPOINT (server-side proxy) when configured; otherwise runs the
 * local verified-knowledge demo responder without pretending to be a live LLM.
 */
export async function sendAssistantMessage(
  input: string,
  history: ChatMessage[],
  enquiry: EnquiryDraft,
): Promise<AssistantResponse> {
  if (AI_ENDPOINT) {
    const res = await fetch(AI_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: input.slice(0, 1500),
        history: history.slice(-10).map((m) => ({ role: m.role, content: m.content })),
      }),
    });
    if (!res.ok) {
      throw new Error(`Assistant service returned ${res.status}`);
    }
    const data = (await res.json()) as { reply?: string };
    if (data.reply) {
      return { content: data.reply, isDemo: false, nextEnquiry: enquiry };
    }
  }

  // Brief natural delay in demo mode so typing indicator is visible
  await new Promise((r) => setTimeout(r, 380));
  return localDemoRespond(input, history, enquiry);
}

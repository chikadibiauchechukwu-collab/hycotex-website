import { siteConfig } from '@/config/site';
import { equipmentProfiles } from '@/data/equipment';
import { listMarketplaceCategories, listMarketplaceProducts } from '@/services/marketplaceRepository';
import { services } from '@/data/services';

export const STARTER_QUESTIONS = [
  'What does HYCOTEX do?',
  'What products do you offer?',
  'Do you carry out waterproofing?',
  'Tell me about Letania Nigeria Limited.',
  'How can I request a quotation?',
  'How do I contact your team?',
] as const;

/**
 * Verified business knowledge base for the Phase A local responder.
 * Only verified facts from siteConfig, equipmentProfiles, and services are included.
 */
export const assistantKnowledge = {
  hycotex: {
    name: siteConfig.name,
    shortName: siteConfig.shortName,
    tagline: siteConfig.tagline,
    description:
      'HYCOTEX Nigeria Limited is an industrial engineering and equipment supply company based in Port Harcourt, Rivers State, Nigeria.',
    equipmentCategories: equipmentProfiles.map((p) => p.name),
    /** Industrial equipment categories with their live marketplace items. */
    catalogueCategories: listMarketplaceCategories().map((category) => ({
      name: category.name,
      summary: category.summary,
      items: listMarketplaceProducts()
        .filter((product) => product.categorySlug === category.slug)
        .map((product) => ({ name: product.name, slug: product.slug, description: product.description })),
    })),
    catalogueNote:
      'Catalogue listings are reference/sourcing entries. Brand, model, price and availability are not verified until confirmed per unit; Request a Quote.',
    serviceNames: services.map((s) => s.name),
  },
  letania: {
    name: siteConfig.sisterCompany.name,
    description:
      'Letania Nigeria Limited is a separate company operating at the same Port Harcourt industrial premises as HYCOTEX Nigeria Limited, under the same ownership of Mr. Hygenius Chidi Anyanwu.',
    verifiedDetailsNote:
      'I do not have verified details on Letania Nigeria Limited’s specific products, services, or industry activities yet. I can connect you directly with the team or Mr. Hygenius Chidi Anyanwu for accurate information.',
  },
  owner: {
    name: siteConfig.owner.name,
    role: siteConfig.owner.role,
    email: siteConfig.owner.email,
  },
  contact: {
    phoneDisplay: siteConfig.contact.phoneDisplay,
    phoneHref: siteConfig.contact.phoneHref,
    whatsappNumber: siteConfig.contact.whatsappNumber,
    whatsappDisplay: siteConfig.contact.whatsappDisplay,
    generalEmail: siteConfig.contact.email,
    ownerEmail: siteConfig.contact.ownerEmail,
    address: siteConfig.addresses.business.lines.join(', '),
  },
} as const;

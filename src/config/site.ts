/**
 * Single source of truth for company details.
 *
 * Only details supplied by HYCOTEX are filled in. Anything unconfirmed is
 * left empty (or flagged) so the site never shows invented information.
 * In a later phase these values move into the database and become editable
 * from the admin dashboard.
 */

const envEmail =
  (import.meta.env.VITE_COMPANY_EMAIL as string | undefined)?.trim() ||
  'hycotexnigerialimited2017@gmail.com';
const ownerEmail =
  (import.meta.env.VITE_OWNER_EMAIL as string | undefined)?.trim() ||
  'hycotexnigerialimited2017@gmail.com';
const envWhatsappNumber =
  (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined)?.replace(/\D/g, '') ||
  '2348033387738';
const envWhatsappDisplay =
  (import.meta.env.VITE_WHATSAPP_DISPLAY as string | undefined)?.trim() ||
  '+234 803 338 7738';

function envFlag(value: unknown): boolean {
  return (
    typeof value === 'string' &&
    ['1', 'true', 'yes', 'on'].includes(value.trim().toLowerCase())
  );
}

/**
 * Public email contact switch.
 *
 * HYCOTEX has not confirmed a monitored mailbox or a working delivery route,
 * so email contact is hidden across the site. The addresses stay configured
 * above for internal records and customer follow-up. After verifying a real,
 * monitored mailbox, set VITE_PUBLIC_EMAIL_ENABLED=true to bring the email
 * links back in the footer, contact page and owner profile — no code changes
 * needed. See docs/EMAIL_RESTORE.md.
 */
const publicEmailEnabled = envFlag(import.meta.env.VITE_PUBLIC_EMAIL_ENABLED);

export const siteConfig = {
  name: 'HYCOTEX NIGERIA LIMITED',
  shortName: 'HYCOTEX',
  legalSuffix: 'NIGERIA LIMITED',

  owner: {
    name: 'Mr. Hygenius Chidi Anyanwu',
    role: 'Owner — HYCOTEX Nigeria Limited & Letania Nigeria Limited',
    email: ownerEmail,
    portrait: '/images/founder.jpg',
  },

  sisterCompany: {
    name: 'Letania Nigeria Limited',
    shortName: 'LETANIA',
    legalSuffix: 'NIGERIA LIMITED',
  },

  /**
   * TEMPORARY. The official logo has not been supplied. The wordmark and
   * mark in components/brand/Logo.tsx are placeholders: replace that one
   * component (or point it at an image) when the official logo arrives.
   * The tagline below is taken from the supplied branding image — confirm
   * which tagline the owner wants before launch.
   */
  tagline: 'Engineering Solutions for a Greater Tomorrow',

  contact: {
    phoneDisplay: '0803 338 7738',
    phoneHref: 'tel:+2348033387738',
    whatsappNumber: envWhatsappNumber, // digits only, as wa.me requires
    whatsappDisplay: envWhatsappDisplay,
    /**
     * Internal contact record only. The public site does not display these
     * addresses or open an email client; enquiries are saved in the system.
     */
    email: envEmail,
    ownerEmail,
  },

  /**
   * Controls the optional public email channel. Off by default; see
   * VITE_PUBLIC_EMAIL_ENABLED and docs/EMAIL_RESTORE.md.
   */
  publicEmail: {
    enabled: publicEmailEnabled,
    address: envEmail,
  },

  addresses: {
    business: {
      label: 'Business location',
      lines: [
        'Bedkana Yard, around Plot 11',
        'Trans-Amadi Industrial Layout',
        'Port Harcourt, Rivers State, Nigeria',
      ],
    },
    registered: {
      label: 'Registered address',
      lines: ['15 Warri Street', 'Port Harcourt, Rivers State, Nigeria'],
    },
  },

  /**
   * Delivery is NOT promised anywhere on the site yet. Shipping zones, fees
   * and timelines will be configured from the admin dashboard once the owner
   * confirms them.
   */
  delivery: {
    confirmed: false,
    notice:
      'Delivery arrangements, coverage areas and charges are confirmed per order. Contact us for details.',
  },

  /** Default pricing-verification expiry in days (admin-configurable later). */
  defaultPriceExpiryDays: 30,
} as const;

export type SiteConfig = typeof siteConfig;

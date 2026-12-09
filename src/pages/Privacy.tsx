import { Container } from '@/components/ui/Container';
import { PageHero } from '@/components/ui/PageHero';
import { siteConfig } from '@/config/site';
import { useCookieConsent } from '@/context/CookieConsentContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

interface PrivacySection {
  title: string;
  body: string;
  points?: string[];
}

const sections: PrivacySection[] = [
  {
    title: 'What this policy covers',
    body: 'This policy explains how HYCOTEX NIGERIA LIMITED handles information submitted through this website and the choices you have over cookies and browser storage. It applies to the enquiry and quotation forms, the equipment cart, staff authentication and direct contact made using the telephone or WhatsApp details published here.',
  },
  {
    title: 'Information you provide',
    body: 'The enquiry form asks for your name, company, email address, phone number, the product or service you are interested in, and the details of your enquiry. You choose what to send. Do not include sensitive personal information that is not needed to respond to an industrial enquiry.',
  },
  {
    title: 'How the form works',
    body: 'When you submit an enquiry, the details you enter are saved directly in the HYCOTEX enquiry system so the team can respond and keep track of your request. You receive a reference on screen for the saved enquiry. No email is sent and no email app is opened by the submission. After saving, WhatsApp opens with the same enquiry so you can send a copy; nothing is sent until you press Send there. If a WhatsApp Business notification has been configured on the server, a copy of the enquiry is also sent to the HYCOTEX team\'s WhatsApp number automatically.',
  },
  {
    title: 'How information is used',
    body: 'Information is used only to understand and respond to your enquiry, to prepare a quotation or specification, and to follow up on the work you have asked about. It is not sold, and it is not used for unrelated marketing.',
  },
  {
    title: 'Sharing',
    body: 'Your enquiry may be seen by the HYCOTEX team members who need it to respond. The site uses service providers for hosting, database storage and staff authentication. Where WhatsApp is used, the message is also subject to WhatsApp\'s own privacy terms; an automatic WhatsApp notification, when configured, is processed by Meta (WhatsApp Business Cloud API) or the CallMeBot relay, depending on which provider is enabled, to deliver it. We do not publish client details without permission.',
  },
  {
    title: 'Cookies and local storage',
    body: 'This site uses a small amount of browser storage. Some is strictly necessary for the feature you are using; optional categories stay off until you consent. We do not use cookies or local storage to keep passwords, payment details or sensitive customer information.',
    points: [
      'Cookie choice: your consent version, timestamp and category choices are stored in your browser so we do not ask on every visit.',
      'Equipment cart and enquiry draft: these remember selected items and form entries while you use the site.',
      'Staff session: Supabase authentication stores a session token so authorised staff stay signed in to the admin area. It is required for that area to work.',
      'Soundtrack preference: volume and mute choices are saved only when functional consent is enabled. The soundtrack never plays without a deliberate click.',
    ],
  },
  {
    title: 'Cookie categories',
    body: 'The Cookie settings panel explains and controls each category. Strictly necessary storage is always on; the other categories are optional and off by default.',
    points: [
      'Strictly necessary: required for security, navigation, enquiry submission, the equipment cart and remembering your consent choice. These cannot be switched off.',
      'Analytics: would help us understand which pages and equipment are useful. No analytics provider is connected at present, so no analytics script is loaded even if you enable this category.',
      'Marketing: would be used to measure campaigns or show relevant advertising. No advertising or marketing provider is connected at present, so no marketing script is loaded.',
      'Functional: remembers optional conveniences such as soundtrack volume. It is disabled until you allow it.',
    ],
  },
  {
    title: 'Consent, version and withdrawal',
    body: 'Optional categories are off by default. You can accept all cookies, reject optional cookies, or choose individual categories. Your choice is saved with the consent policy version and a timestamp, so the banner is not shown again while that version remains current. If the policy or categories change, we ask again. You can change or withdraw your choice at any time using Cookie settings in the footer. Withdrawing consent stops future optional processing; it does not affect processing that already happened, and it does not delete an enquiry you have already submitted.',
  },
  {
    title: 'Retention',
    body: 'Your consent record remains in your browser until you clear site data or choose again under a new policy version. Enquiries are retained only as long as needed to deal with the request and any resulting commercial relationship. Staff sessions end when the user signs out or the authentication token expires. You can ask for your enquiry information to be corrected or deleted by contacting the team using the details below.',
  },
  {
    title: 'Third-party services actually used',
    body: 'The site currently uses Supabase for database storage and staff authentication, Vercel for hosting and serverless functions, and Google Fonts for the typefaces requested by the page. The WhatsApp chat opens only after you submit an enquiry. If automatic WhatsApp notification is configured on the server, your enquiry details are sent to the configured provider (Meta WhatsApp Business Cloud API, or a CallMeBot relay) to deliver a copy to the team. No email provider, analytics service or advertising provider is connected. These providers may process standard technical data such as an IP address, browser information and the requested URL as part of delivering the site; their own privacy terms also apply.',
  },
  {
    title: 'Contact',
    body: `Questions about this policy or your information can be sent to HYCOTEX NIGERIA LIMITED at ${siteConfig.addresses.business.lines.join(', ')}. Telephone: ${siteConfig.contact.phoneDisplay}. WhatsApp: ${siteConfig.contact.whatsappDisplay}.${siteConfig.publicEmail.enabled ? ` Email: ${siteConfig.publicEmail.address}.` : ''} You can also use the enquiry form on the Contact page.`,
  },
];

export default function Privacy() {
  useDocumentTitle(
    'Privacy policy',
    'How HYCOTEX NIGERIA LIMITED handles information, cookies and browser storage on this website.',
  );
  const { openSettings } = useCookieConsent();

  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="PRIVACY POLICY."
        index="09"
        intro="How information submitted through this website is handled. This page describes the current implementation honestly, including database storage, the WhatsApp handoff after submission and your cookie choices."
      />
      <section className="bg-mist-50 py-16 sm:py-20">
        <Container className="grid gap-10 lg:grid-cols-[0.35fr_0.65fr]">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <p className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-teal-700">Effective</p>
            <p className="mt-1 text-sm text-charcoal-600">9 December 2026</p>
            <p className="mt-6 text-xs leading-relaxed text-charcoal-600">
              This is a plain-language website policy, not a substitute for legal advice. It will be reviewed as the
              enquiry system and any future online trading features evolve.
            </p>
            <button
              type="button"
              onClick={(event) => openSettings(event.currentTarget)}
              className="mt-5 inline-flex items-center gap-2 rounded-sm border border-charcoal-300 bg-white px-4 py-2.5 font-display text-xs font-semibold text-graphite-950 transition-colors hover:border-teal-500 hover:text-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2"
            >
              Open cookie settings
            </button>
          </aside>
          <div className="space-y-8">
            {sections.map((s, i) => (
              <article key={s.title} className="border-t border-charcoal-200 pt-6">
                <p className="font-mono text-[0.58rem] tracking-[0.18em] text-charcoal-600">{String(i + 1).padStart(2, '0')}</p>
                <h2 className="mt-2 font-display text-xl font-bold tracking-tight text-graphite-950">{s.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-charcoal-600">{s.body}</p>
                {s.points && (
                  <ul className="mt-3 space-y-2">
                    {s.points.map((point) => (
                      <li key={point} className="flex gap-2.5 text-sm leading-relaxed text-charcoal-600">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" aria-hidden="true" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}

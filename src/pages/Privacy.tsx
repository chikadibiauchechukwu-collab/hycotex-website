import { Container } from '@/components/ui/Container';
import { PageHero } from '@/components/ui/PageHero';
import { siteConfig } from '@/config/site';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

const sections = [
  {
    title: 'What this policy covers',
    body: 'This policy explains how HYCOTEX NIGERIA LIMITED handles information submitted through this website. It applies to the enquiry and quotation forms, and to direct contact made using the telephone or WhatsApp details published here.',
  },
  {
    title: 'Information you provide',
    body: 'The enquiry form asks for your name, company, email address, phone number, the product or service you are interested in, and the details of your enquiry. You choose what to send. Do not include sensitive personal information that is not needed to respond to an industrial enquiry.',
  },
  {
    title: 'How the form works',
    body: 'When you submit an enquiry, the details you enter are saved in the HYCOTEX enquiry system so the team can respond and keep track of your request. You receive a reference for the saved enquiry. Where email notification is configured, the system also attempts to send a notification email to the HYCOTEX team; if that email cannot be delivered, your enquiry remains saved and visible in the admin dashboard. The WhatsApp and email buttons are optional direct channels that open your own app; nothing is sent through them until you press Send.',
  },
  {
    title: 'How information is used',
    body: 'Information is used only to understand and respond to your enquiry, to prepare a quotation or specification, and to follow up on the work you have asked about. It is not sold, and it is not used for unrelated marketing.',
  },
  {
    title: 'Sharing',
    body: 'Your enquiry may be seen by the HYCOTEX team members who need it to respond. Where WhatsApp is used, the message is also subject to WhatsApp\'s own privacy terms. We do not publish client details without permission.',
  },
  {
    title: 'Retention and your choices',
    body: 'Enquiries are retained only as long as needed to deal with the request and any resulting commercial relationship. You can ask for your enquiry information to be corrected or deleted by contacting the team using the details below.',
  },
  {
    title: 'Cookies and analytics',
    body: 'This website does not set advertising cookies and does not currently run third-party analytics. The optional soundtrack stores a volume preference in your browser only. If analytics or other tools are added, this policy will explain them first.',
  },
  {
    title: 'Contact',
    body: `Questions about this policy can be sent to HYCOTEX NIGERIA LIMITED at ${siteConfig.addresses.business.lines.join(', ')}. Telephone: ${siteConfig.contact.phoneDisplay}. WhatsApp: ${siteConfig.contact.whatsappDisplay}. Email: ${siteConfig.contact.email}.`,
  },
];

export default function Privacy() {
  useDocumentTitle('Privacy policy', 'How HYCOTEX NIGERIA LIMITED handles information submitted through this website.');
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="PRIVACY POLICY."
        index="09"
        intro="How information submitted through this website is handled. This page describes the current implementation honestly, including database storage, optional email notification and the WhatsApp/email handoff."
      />
      <section className="bg-mist-50 py-16 sm:py-20">
        <Container className="grid gap-10 lg:grid-cols-[0.35fr_0.65fr]">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <p className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-teal-700">Effective</p>
            <p className="mt-1 text-sm text-charcoal-600">1 December 2026</p>
            <p className="mt-6 text-xs leading-relaxed text-charcoal-600">
              This is a plain-language website policy, not a substitute for legal advice. It will be reviewed as the
              enquiry system and any future online trading features evolve.
            </p>
          </aside>
          <div className="space-y-8">
            {sections.map((s, i) => (
              <article key={s.title} className="border-t border-charcoal-200 pt-6">
                <p className="font-mono text-[0.58rem] tracking-[0.18em] text-charcoal-600">{String(i + 1).padStart(2, '0')}</p>
                <h2 className="mt-2 font-display text-xl font-bold tracking-tight text-graphite-950">{s.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-charcoal-600">{s.body}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}

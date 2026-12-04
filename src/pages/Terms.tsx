import { Container } from '@/components/ui/Container';
import { PageHero } from '@/components/ui/PageHero';
import { siteConfig } from '@/config/site';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

const sections = [
  {
    title: 'Using this website',
    body: 'This website presents information about HYCOTEX NIGERIA LIMITED, the equipment families the company sources and supports, and the engineering services it provides. By using the site you accept these terms.',
  },
  {
    title: 'Catalogue information',
    body: 'Machinery entries are sourcing profiles, not stock listings. They do not constitute an offer for sale, a guarantee of availability, or a statement that a particular brand, model, capacity or price is held. Every unit is specified and quoted per enquiry.',
  },
  {
    title: 'Illustrations and 3D models',
    body: 'Technical drawings, category illustrations and the interactive centrifugal pump assembly are illustrative. They are not photographs of stock and do not represent a specific machine offered by HYCOTEX. Product photography, where published, is labelled as actual, manufacturer-supplied or illustrative.',
  },
  {
    title: 'Quotations and specifications',
    body: 'A quotation is valid only for the scope, validity period and conditions stated in that quotation. Information on this website is general and must not be relied on as a final specification. Technical values are confirmed against the actual offered equipment before an order is accepted.',
  },
  {
    title: 'Enquiries and availability',
    body: 'Submitting an enquiry does not create a contract. Availability, lead time, delivery and commercial terms are confirmed in writing. Descriptions of service areas do not imply a certification, capacity, client relationship or completed project.',
  },
  {
    title: 'Intellectual property',
    body: 'The HYCOTEX name, brand mark, site design, written content and technical illustrations are the property of HYCOTEX NIGERIA LIMITED or used with permission. You may not reproduce them for commercial use without written consent.',
  },
  {
    title: 'Liability',
    body: 'The website is provided in good faith. To the extent permitted by law, HYCOTEX is not liable for loss arising from reliance on general website content where no written quotation or contract applies. Nothing in these terms excludes liability that cannot lawfully be excluded.',
  },
  {
    title: 'Governing law and contact',
    body: `These terms are governed by the laws of the Federal Republic of Nigeria. Questions can be raised at ${siteConfig.addresses.business.lines.join(', ')}; telephone ${siteConfig.contact.phoneDisplay}; WhatsApp ${siteConfig.contact.whatsappDisplay}.`,
  },
];

export default function Terms() {
  useDocumentTitle('Terms and conditions', 'Terms for using the HYCOTEX NIGERIA LIMITED website, catalogue information and illustrative 3D models.');
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="TERMS & CONDITIONS."
        index="10"
        intro="The basis on which this website, its catalogue information and its illustrative technical material may be used."
      />
      <section className="bg-mist-50 py-16 sm:py-20">
        <Container className="grid gap-10 lg:grid-cols-[0.35fr_0.65fr]">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <p className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-teal-700">Effective</p>
            <p className="mt-1 text-sm text-charcoal-600">1 December 2026</p>
            <p className="mt-6 text-xs leading-relaxed text-charcoal-600">
              These terms are a plain-language website notice. Transactional terms will be issued with any quotation or
              contract.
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

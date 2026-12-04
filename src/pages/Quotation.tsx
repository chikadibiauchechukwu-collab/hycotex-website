import { ArrowRight, CheckCircle2, FileText, MessageCircle, Phone } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { Container } from '@/components/ui/Container';
import { PageHero } from '@/components/ui/PageHero';
import { Button } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { services } from '@/data/services';
import { catalogueProducts, equipmentProfiles } from '@/data/equipment';
import { siteConfig } from '@/config/site';
import { generalEnquiryLink } from '@/lib/whatsapp';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

const include = [
  'Equipment type or the duty it must perform',
  'Flow, pressure, power or capacity if known',
  'Fluid, temperature and operating conditions',
  'Quantity, site location and required timeline',
  'Drawings, nameplate photos or existing specifications',
];

export default function Quotation() {
  useDocumentTitle(
    'Request a quotation',
    'Request a HYCOTEX quotation for industrial equipment or engineering work. Send the duty, conditions and timeline, and the technical team will respond.',
  );
  const [params] = useSearchParams();

  const serviceParam = params.get('service') ?? '';
  const productParam = params.get('product') ?? '';
  const preset =
    services.find((s) => s.slug === serviceParam)?.name ??
    services.find((s) => s.name === serviceParam)?.name ??
    equipmentProfiles.find((p) => p.slug === productParam)?.name ??
    equipmentProfiles.find((p) => p.name === productParam)?.name ??
    catalogueProducts.find((p) => p.slug === productParam)?.name ??
    catalogueProducts.find((p) => p.name === productParam)?.name ??
    productParam;

  return (
    <>
      <PageHero
        eyebrow="Request a quotation"
        title="A QUOTATION STARTS WITH THE DUTY."
        index="08"
        intro="Describe the equipment or engineering work. We will respond with a quotation, or confirm what still needs to be established before one can be issued."
      >
        <div className="flex flex-wrap gap-3">
          <Button href={siteConfig.contact.phoneHref} size="lg">
            <Phone className="h-4 w-4" aria-hidden="true" /> Call {siteConfig.contact.phoneDisplay}
          </Button>
          <Button href={generalEnquiryLink} variant="outlineLight" size="lg">
            <MessageCircle className="h-4 w-4" aria-hidden="true" /> Use WhatsApp instead
          </Button>
        </div>
      </PageHero>

      <section className="relative overflow-hidden bg-mist-50 py-16 sm:py-24">
        <div className="pointer-events-none absolute inset-0 bg-blueprint-light opacity-40" aria-hidden="true" />
        <Container className="relative grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <Reveal>
            <div className="rounded-sm border border-charcoal-200 bg-white p-6 shadow-lift sm:p-8">
              <p className="font-mono text-[0.58rem] uppercase tracking-[0.22em] text-teal-700">Quotation request</p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-graphite-950">Tell us what you need.</h2>
              <p className="mt-2 text-sm leading-relaxed text-charcoal-600">
                The more context you give, the more useful the first response. If something is unknown, say so — that is
                part of the specification work.
              </p>
              <div className="mt-7">
                <EnquiryForm source="quotation-page" presetInterest={preset} />
              </div>
            </div>
          </Reveal>

          <div className="space-y-5">
            <Reveal delay={0.05}>
              <div className="rounded-sm border border-charcoal-200 bg-white p-6">
                <p className="flex items-center gap-2 font-mono text-[0.58rem] uppercase tracking-[0.18em] text-teal-700">
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" /> What to include
                </p>
                <ul className="mt-4 space-y-2.5">
                  {include.map((i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm leading-relaxed text-charcoal-600">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" aria-hidden="true" />
                      {i}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="rounded-sm bg-graphite-950 p-6 text-white">
                <p className="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-teal-300">How this works for now</p>
                <p className="mt-3 text-sm leading-relaxed text-charcoal-300">
                  Submitting saves your enquiry to the secure HYCOTEX enquiry system and gives you a reference. Where
                  email notification is configured, the team is also notified automatically; otherwise the saved
                  enquiry is visible in the admin dashboard. WhatsApp opens so you can send a copy.
                </p>
                <p className="mt-3 text-[0.68rem] leading-relaxed text-charcoal-400">
                  You can still open WhatsApp or your own email app as a separate option. Nothing is sent through those
                  channels until you press Send.
                </p>
                <Button to="/contact" variant="outlineLight" className="mt-5">
                  Contact details
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            </Reveal>

            <Reveal delay={0.15}>
              <div className="rounded-sm border border-charcoal-200 bg-white p-6">
                <p className="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-charcoal-600">Prefer to talk?</p>
                <a href={siteConfig.contact.phoneHref} className="mt-2 block font-display text-2xl font-bold tracking-tight text-graphite-950 hover:text-teal-700">
                  {siteConfig.contact.phoneDisplay}
                </a>
                <a
                  href={generalEnquiryLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-2 font-mono text-[0.58rem] uppercase tracking-[0.16em] text-teal-700 hover:text-graphite-950"
                >
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" /> WhatsApp {siteConfig.contact.whatsappDisplay}
                </a>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>
    </>
  );
}

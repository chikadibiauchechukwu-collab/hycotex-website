import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, Clock3, Copy, ExternalLink, Mail, MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { PageHero } from '@/components/ui/PageHero';
import { Button } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { siteConfig } from '@/config/site';
import { generalEnquiryLink } from '@/lib/whatsapp';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

const mapsLink =
  'https://www.google.com/maps/search/?api=1&query=' +
  encodeURIComponent('Bedkana Yard, Trans-Amadi Industrial Layout, Port Harcourt, Rivers State, Nigeria');

export default function Contact() {
  useDocumentTitle(
    'Contact HYCOTEX',
    'Contact HYCOTEX NIGERIA LIMITED in Port Harcourt — telephone, WhatsApp, business address and a direct enquiry form for equipment and engineering requirements.',
  );
  const [params] = useSearchParams();
  const isLetania = params.get('company')?.toLowerCase() === 'letania';
  const presetInterest = isLetania ? 'Letania Nigeria Limited — General Enquiry' : '';
  const { contact, addresses, delivery, owner, sisterCompany } = siteConfig;
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  const copyEmail = (email: string) => {
    navigator.clipboard?.writeText(email).then(() => {
      setCopiedEmail(email);
      setTimeout(() => setCopiedEmail((cur) => (cur === email ? null : cur)), 2000);
    });
  };

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="START A CONVERSATION."
        index="07"
        intro="Tell us what you are trying to move, power, build or fix. Telephone and WhatsApp are the fastest verified channels; the enquiry form below also reaches the team."
      >
        <div className="flex flex-wrap gap-3">
          <Button href={contact.phoneHref} size="lg">
            <Phone className="h-4 w-4" aria-hidden="true" /> {contact.phoneDisplay}
          </Button>
          <Button href={generalEnquiryLink} variant="outlineLight" size="lg">
            <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp the team
          </Button>
        </div>
      </PageHero>

      <section className="relative overflow-hidden bg-mist-50 py-16 sm:py-24">
        <div className="pointer-events-none absolute inset-0 bg-blueprint-light opacity-40" aria-hidden="true" />
        <Container className="relative grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          {/* details column */}
          <div>
            <Reveal>
              <p className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-teal-700">Direct channels</p>
              <h2 className="mt-3 font-display text-3xl font-extrabold leading-[1.03] tracking-[-0.04em] text-graphite-950 sm:text-4xl">
                Reach the people
                <br />
                who specify the work.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-charcoal-600">
                No call-centre layer. The enquiry goes to the technical team, who can discuss the application and the
                practical next step.
              </p>
            </Reveal>

            <div className="mt-8 space-y-3">
              <Reveal>
                <a
                  href={contact.phoneHref}
                  className="group flex items-center gap-4 rounded-sm border border-charcoal-200 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-teal-500/50 hover:shadow-lift"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm bg-graphite-950 text-teal-300">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="flex-1">
                    <span className="block font-mono text-[0.55rem] uppercase tracking-[0.18em] text-charcoal-600">Telephone</span>
                    <span className="mt-1 block font-display text-base font-bold text-graphite-950">{contact.phoneDisplay}</span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-charcoal-500 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </a>
              </Reveal>

              <Reveal delay={0.04}>
                <a
                  href={generalEnquiryLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-4 rounded-sm border border-charcoal-200 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-teal-500/50 hover:shadow-lift"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm bg-graphite-950 text-teal-300">
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="flex-1">
                    <span className="block font-mono text-[0.55rem] uppercase tracking-[0.18em] text-charcoal-600">WhatsApp</span>
                    <span className="mt-1 block font-display text-base font-bold text-graphite-950">{contact.whatsappDisplay}</span>
                  </span>
                  <ExternalLink className="h-4 w-4 text-charcoal-500 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                </a>
              </Reveal>

              <Reveal delay={0.08}>
                <div className="space-y-3 rounded-sm border border-charcoal-200 bg-white p-5">
                  <div className="flex items-start gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm bg-graphite-950 text-teal-300">
                      <Mail className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <span className="block font-mono text-[0.55rem] uppercase tracking-[0.18em] text-charcoal-600">
                        HYCOTEX General Email
                      </span>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <a
                          href={`mailto:${contact.email}`}
                          className="truncate font-display text-sm font-bold text-graphite-950 hover:text-teal-700 sm:text-base"
                        >
                          {contact.email}
                        </a>
                        <button
                          type="button"
                          onClick={() => copyEmail(contact.email)}
                          aria-label="Copy HYCOTEX email"
                          className="inline-flex shrink-0 items-center gap-1 rounded-sm border border-charcoal-200 px-2 py-1 font-mono text-[0.55rem] uppercase tracking-[0.12em] text-charcoal-600 transition-colors hover:border-teal-500 hover:text-graphite-950"
                        >
                          {copiedEmail === contact.email ? (
                            <>
                              <Check className="h-3 w-3 text-teal-600" aria-hidden="true" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" aria-hidden="true" /> Copy
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-charcoal-100 pt-3">
                    <span className="block font-mono text-[0.55rem] uppercase tracking-[0.18em] text-charcoal-600">
                      Owner Direct ({owner.name})
                    </span>
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <a
                        href={`mailto:${contact.ownerEmail}`}
                        className="truncate font-display text-sm font-semibold text-graphite-950 hover:text-teal-700"
                      >
                        {contact.ownerEmail}
                      </a>
                      <button
                        type="button"
                        onClick={() => copyEmail(contact.ownerEmail)}
                        aria-label="Copy owner email"
                        className="inline-flex shrink-0 items-center gap-1 rounded-sm border border-charcoal-200 px-2 py-1 font-mono text-[0.55rem] uppercase tracking-[0.12em] text-charcoal-600 transition-colors hover:border-teal-500 hover:text-graphite-950"
                      >
                        {copiedEmail === contact.ownerEmail ? (
                          <>
                            <Check className="h-3 w-3 text-teal-600" aria-hidden="true" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" aria-hidden="true" /> Copy
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>

            <Reveal delay={0.12}>
              <div className="mt-8 rounded-sm bg-graphite-950 p-6 text-white">
                <div className="flex items-center gap-2 font-mono text-[0.55rem] uppercase tracking-[0.18em] text-teal-300">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> Shared business location
                </div>
                <p className="mt-2 text-xs font-medium text-charcoal-300">
                  {siteConfig.name} &amp; {sisterCompany.name}
                </p>
                <address className="mt-3 space-y-0.5 text-sm not-italic leading-relaxed text-charcoal-200">
                  {addresses.business.lines.map((l) => (
                    <span key={l} className="block">
                      {l}
                    </span>
                  ))}
                </address>
                <a
                  href={mapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 font-mono text-[0.55rem] uppercase tracking-[0.16em] text-teal-300 hover:text-white"
                >
                  Search on Google Maps <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
                <div className="mt-5 border-t border-white/10 pt-4">
                  <p className="font-mono text-[0.52rem] uppercase tracking-[0.16em] text-charcoal-400">Registered address</p>
                  <p className="mt-1 text-xs leading-relaxed text-charcoal-400">{addresses.registered.lines.join(', ')}</p>
                </div>
              </div>
            </Reveal>

            <div className="mt-6 flex flex-wrap gap-4 text-[0.68rem] text-charcoal-600">
              <span className="inline-flex items-center gap-1.5">
                <Clock3 className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" /> Business hours to be confirmed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" /> Details used only to respond
              </span>
            </div>
          </div>

          {/* form column */}
          <Reveal delay={0.06} className="lg:pt-2">
            <div className="rounded-sm border border-charcoal-200 bg-white p-6 shadow-lift sm:p-8">
              <p className="font-mono text-[0.58rem] uppercase tracking-[0.22em] text-teal-700">Enquiry form</p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-graphite-950">Tell us what you need.</h2>
              <p className="mt-2 text-sm leading-relaxed text-charcoal-600">
                Include the application, equipment type, quantity, site location and timeline if known.
              </p>
              <div className="mt-7">
                <EnquiryForm source="contact-page" presetInterest={presetInterest} />
              </div>
            </div>
            <p className="mt-4 text-[0.65rem] leading-relaxed text-charcoal-600">
              {delivery.notice}
            </p>
          </Reveal>
        </Container>
      </section>
    </>
  );
}

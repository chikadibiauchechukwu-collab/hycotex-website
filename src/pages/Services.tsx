import { ArrowRight, ArrowUpRight, ClipboardCheck, MessagesSquare, Settings2, Wrench } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { PageHero } from '@/components/ui/PageHero';
import { Button } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { EquipmentGlyph } from '@/components/catalogue/EquipmentGlyph';
import { CtaBand } from '@/components/ui/CtaBand';
import { services } from '@/data/services';
import type { EquipmentArtKey } from '@/data/equipment';
import { siteConfig } from '@/config/site';
import { generalEnquiryLink } from '@/lib/whatsapp';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

const artFor: Record<string, EquipmentArtKey> = {
  'engineering-services': 'pump',
  'construction-project-execution': 'machinery',
  'engineering-planning-design': 'multistage',
  'equipment-supply-installation': 'valve',
  'pumps-centrifugal-machines': 'pump',
  'maintenance-technical-support': 'spares',
  'waterproofing-protective-works': 'machinery',
  consultancy: 'motor',
};

const engagement = [
  { icon: MessagesSquare, k: 'Listen', v: 'Understand the plant, the process and the constraint.' },
  { icon: ClipboardCheck, k: 'Define', v: 'Agree the scope, specification and what success looks like.' },
  { icon: Settings2, k: 'Deliver', v: 'Supply, install or execute against the agreed scope.' },
  { icon: Wrench, k: 'Support', v: 'Stay available for maintenance, parts and technical questions.' },
];

export default function Services() {
  useDocumentTitle(
    'Engineering solutions',
    'HYCOTEX engineering services: engineering works, planning and design, equipment supply and installation, maintenance and technical support in Port Harcourt, Nigeria.',
  );

  return (
    <>
      <PageHero
        eyebrow="Engineering solutions"
        title="CAPABILITY, DELIVERED AS ONE SCOPE."
        index="02"
        intro="HYCOTEX provides engineering-related services alongside industrial equipment supply — from planning and design through installation and technical support. The full scope of any engagement is agreed in writing."
      >
        <div className="flex flex-wrap gap-3">
          <Button to="/quotation" size="lg">
            Discuss a requirement
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button href={generalEnquiryLink} variant="outlineLight" size="lg">
            WhatsApp the team
          </Button>
        </div>
      </PageHero>

      <section className="relative overflow-hidden bg-mist-50 py-16 sm:py-24">
        <div className="pointer-events-none absolute inset-0 bg-blueprint-light opacity-40" aria-hidden="true" />
        <Container className="relative">
          <Reveal>
            <SectionHeading
              eyebrow="Service areas"
              title="Where HYCOTEX can take responsibility."
              intro={`${services.length} service areas drawn from company material. Descriptions stay deliberately general: any specific scope, capacity or certification is confirmed in writing before work begins.`}
            />
          </Reveal>

          <div className="mt-14 space-y-px overflow-hidden rounded-sm border border-charcoal-200 bg-charcoal-200">
            {services.map((s, i) => {
              const flip = i % 2 === 1;
              return (
                <Reveal key={s.slug} delay={Math.min(i * 0.04, 0.2)}>
                  <article className="grid gap-0 bg-white lg:grid-cols-2">
                    <div className={`relative min-h-[16rem] overflow-hidden bg-graphite-950 p-6 ${flip ? 'lg:order-2' : ''}`}>
                      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_55%_45%,rgba(7,93,232,0.2),transparent_70%)]" aria-hidden="true" />
                      <div className="absolute inset-0 text-silver/85">
                        <EquipmentGlyph art={artFor[s.slug] ?? 'pump'} title={`${s.name} — technical illustration`} />
                      </div>
                      <span className="absolute left-5 top-5 font-mono text-[0.55rem] uppercase tracking-[0.2em] text-charcoal-400">
                        Service {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="absolute bottom-5 right-5 h-1.5 w-1.5 rounded-full bg-ember-500" aria-hidden="true" />
                    </div>

                    <div className={`flex flex-col justify-center p-7 sm:p-10 ${flip ? 'lg:order-1' : ''}`}>
                      <p className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-teal-700">Engineering solution</p>
                      <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-graphite-950 sm:text-3xl">{s.name}</h2>
                      <p className="mt-4 max-w-lg text-[0.95rem] leading-relaxed text-charcoal-600">{s.summary}</p>
                      <div className="mt-6 flex flex-wrap items-center gap-3">
                        <Button to={`/quotation?service=${s.slug}`} variant="primary" size="md">
                          Enquire about this service
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                        <a href={siteConfig.contact.phoneHref} className="group inline-flex items-center gap-2 font-mono text-[0.58rem] uppercase tracking-[0.16em] text-charcoal-600 hover:text-graphite-950">
                          Or call {siteConfig.contact.phoneDisplay}
                          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                        </a>
                      </div>
                      <p className="mt-6 border-t border-charcoal-100 pt-4 text-[0.65rem] leading-relaxed text-charcoal-600">
                        Scope, deliverables, programme and commercial terms are defined per engagement. No certification,
                        capacity or completed-project claim is implied by this service listing.
                      </p>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="on-dark relative overflow-hidden bg-graphite-950 py-16 text-white sm:py-24">
        <div className="pointer-events-none absolute inset-0 bg-blueprint opacity-40" aria-hidden="true" />
        <Container className="relative">
          <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
            <Reveal>
              <SectionHeading
                tone="dark"
                eyebrow="How we work"
                title={
                  <>
                    One technical team,
                    <br />
                    from question to support.
                  </>
                }
                intro="The aim is not to hand over a catalogue page. It is to understand the requirement, specify it properly and remain accountable for the result."
              />
              <Button to="/about" variant="outlineLight" className="mt-7">
                About HYCOTEX
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Reveal>

            <div className="grid gap-px overflow-hidden rounded-sm border border-white/10 bg-white/10 sm:grid-cols-2">
              {engagement.map((e, i) => (
                <Reveal key={e.k} delay={i * 0.06}>
                  <div className="h-full bg-graphite-950 p-6">
                    <div className="flex items-center justify-between">
                      <e.icon className="h-5 w-5 text-teal-400" strokeWidth={1.6} aria-hidden="true" />
                      <span className="font-mono text-[0.55rem] tracking-[0.18em] text-charcoal-400">{String(i + 1).padStart(2, '0')}</span>
                    </div>
                    <h3 className="mt-4 font-display text-lg font-bold !text-white">{e.k}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-charcoal-400">{e.v}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <CtaBand
        title="Have a scope, a drawing or a problem on site?"
        text="Send the details. The team will review them and respond with the questions that matter and the next practical step."
      />
    </>
  );
}

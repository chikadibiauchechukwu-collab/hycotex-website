import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Compass, Eye, HeartHandshake, MapPin, ShieldCheck, Target } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { PageHero } from '@/components/ui/PageHero';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/ui/Reveal';
import { CtaBand } from '@/components/ui/CtaBand';
import { Button } from '@/components/ui/Button';
import { ServiceIcon } from '@/components/ui/ServiceIcon';
import { ImageTypeBadge } from '@/components/product/ImageTypeBadge';
import { services } from '@/data/services';
import { siteConfig } from '@/config/site';
import { media } from '@/config/media';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

const ease = [0.22, 1, 0.36, 1] as const;

const values = [
  {
    icon: Target,
    k: 'Specification first',
    v: 'We define the duty and the conditions before naming equipment. A correct machine on paper is worthless if it does not fit the site.',
  },
  {
    icon: ShieldCheck,
    k: 'Say what is true',
    v: 'Prices carry a verification date. Imagery is labelled. Certifications, history and projects are published only when confirmed.',
  },
  {
    icon: HeartHandshake,
    k: 'Stay reachable',
    v: 'The team remains contactable after the equipment lands — for operation questions, maintenance and correctly identified parts.',
  },
  {
    icon: Compass,
    k: 'Solve the whole problem',
    v: 'Equipment, installation, pipework and support are connected. We try to solve the system, not just supply a box.',
  },
];

function FounderPortrait() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-4%', '4%']);

  return (
    <figure ref={ref} className="relative mx-auto w-full max-w-md pr-2 pb-2 sm:pr-4 sm:pb-4">
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.9, delay: 0.5 }}
        className="absolute bottom-0 right-0 left-2 top-2 rounded-sm border border-teal-500/60 sm:left-4 sm:top-4"
      />

      <motion.div
        initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
        whileInView={{ clipPath: 'inset(0% 0% 0% 0%)' }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 1.2, ease }}
        className="relative aspect-[600/935] overflow-hidden rounded-sm bg-graphite-900 shadow-deep"
      >
        <motion.img
          src={media.founder.src}
          alt={media.founder.alt}
          width={media.founder.width}
          height={media.founder.height}
          decoding="async"
          style={{ y }}
          initial={{ scale: 1.16 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 1.8, ease }}
          className="absolute inset-x-0 -top-[4%] block h-[108%] w-full object-cover object-top"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-graphite-950 via-graphite-950/60 to-transparent" aria-hidden="true" />
        <div className="absolute inset-x-0 bottom-0 p-5">
          <p className="font-display text-lg font-bold text-white">{siteConfig.name}</p>
          <p className="mt-1 font-mono text-[0.58rem] uppercase tracking-[0.18em] text-teal-300">Company representative</p>
        </div>
        <span className="pointer-events-none absolute left-3 top-3 h-6 w-6 border-l-2 border-t-2 border-teal-400" aria-hidden="true" />
        <span className="pointer-events-none absolute bottom-3 right-3 h-6 w-6 border-b-2 border-r-2 border-ember-500" aria-hidden="true" />
      </motion.div>

      <figcaption className="mt-5 flex flex-wrap items-center gap-2">
        <ImageTypeBadge image={{ type: 'actual' }} />
        <span className="text-xs text-charcoal-600">{media.founder.credit}</span>
      </figcaption>
    </figure>
  );
}

export default function About() {
  useDocumentTitle(
    'About HYCOTEX',
    'HYCOTEX NIGERIA LIMITED — an engineering and industrial equipment business based in Port Harcourt, Rivers State. Specification-led supply, engineering services and technical support.',
  );
  const { addresses, contact } = siteConfig;

  return (
    <>
      <PageHero
        eyebrow="About HYCOTEX"
        title="BUILT ON SPECIFICATION. GROUNDED IN PORT HARCOURT."
        index="06"
        intro={`${siteConfig.name} supplies industrial equipment, pumps and centrifugal machines, and provides engineering-related services including engineering works, construction and project planning.`}
      >
        <div className="flex flex-wrap gap-3">
          <Button to="/services" size="lg">
            Engineering solutions
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button to="/contact" variant="outlineLight" size="lg">
            Contact the company
          </Button>
        </div>
      </PageHero>

      {/* Company profile */}
      <section className="relative overflow-hidden bg-mist-50 py-20 sm:py-28">
        <div className="pointer-events-none absolute inset-0 bg-blueprint-light opacity-40" aria-hidden="true" />
        <Container className="relative grid items-center gap-14 lg:grid-cols-[0.78fr_1.22fr] lg:gap-20">
          <FounderPortrait />

          <div>
            <Reveal>
              <SectionHeading
                eyebrow="Company profile"
                title="The people behind the equipment."
                intro="HYCOTEX NIGERIA LIMITED is represented here by the company's own representative, pictured. The company operates from Port Harcourt, Rivers State, serving industrial and construction requirements."
              />
            </Reveal>

            <Reveal delay={0.1}>
              <div className="mt-9 grid gap-3 sm:grid-cols-2">
                {[
                  { icon: Eye, k: 'Mission', v: 'Make industrial equipment decisions clearer, more accurate and better supported.' },
                  { icon: Compass, k: 'Vision', v: 'Be the engineering and equipment partner industry calls first in the region.' },
                ].map((m) => (
                  <div key={m.k} className="rounded-sm border border-charcoal-200 bg-white p-5">
                    <m.icon className="h-5 w-5 text-teal-600" strokeWidth={1.6} aria-hidden="true" />
                    <p className="mt-3 font-mono text-[0.55rem] uppercase tracking-[0.18em] text-charcoal-600">{m.k}</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-charcoal-700">{m.v}</p>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.16}>
              <div className="mt-8 rounded-sm border-l-2 border-teal-500 bg-white p-5">
                <p className="font-mono text-[0.55rem] uppercase tracking-[0.18em] text-teal-700">A note on the record</p>
                <p className="mt-2 text-sm leading-relaxed text-charcoal-600">
                  The representative's full profile, along with the company's history, registrations, certifications and
                  client record, will be published once supplied and verified. We would rather say nothing than say
                  something we cannot prove.
                </p>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* What we do */}
      <section className="on-dark relative overflow-hidden bg-graphite-950 py-20 text-white sm:py-28">
        <div className="pointer-events-none absolute inset-0 bg-blueprint opacity-40" aria-hidden="true" />
        <Container className="relative grid gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
          <Reveal>
            <SectionHeading
              tone="dark"
              eyebrow="The company"
              title="What we do."
              intro="HYCOTEX is an engineering and industrial equipment business. We supply machinery and equipment for industrial operations and construction, and provide engineering services alongside it."
            />
            <div className="mt-7 space-y-5 text-base leading-relaxed text-charcoal-300">
              <p>
                Industrial equipment only works when it is matched to the duty, installed correctly and supported over
                its service life. Our role is to connect those parts: understand the requirement, specify the equipment,
                supply it and stay available afterwards.
              </p>
              <p>
                This website is the start of our online catalogue and enquiry service. We publish equipment families and
                verified company details, and add individual products, photographs and prices only as each is confirmed.
              </p>
            </div>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {[
                { k: 'Based in', v: 'Port Harcourt, Rivers State' },
                { k: 'Business location', v: 'Trans-Amadi Industrial Layout' },
                { k: 'Telephone', v: contact.phoneDisplay },
                { k: 'WhatsApp', v: contact.whatsappDisplay },
              ].map((f) => (
                <div key={f.k} className="rounded-sm border border-white/10 bg-white/[0.03] p-4">
                  <p className="font-mono text-[0.52rem] uppercase tracking-[0.16em] text-charcoal-400">{f.k}</p>
                  <p className="mt-1 text-xs font-medium text-white">{f.v}</p>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <p className="mb-4 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-teal-300">Service areas</p>
            <ul className="grid gap-2.5 sm:grid-cols-2">
              {services.map((s) => (
                <li
                  key={s.slug}
                  className="flex items-center gap-3 rounded-sm border border-white/10 bg-white/[0.03] p-4 transition-colors hover:border-teal-400/50 hover:bg-white/[0.06]"
                >
                  <span className="text-teal-400">
                    <ServiceIcon slug={s.slug} className="h-5 w-5" />
                  </span>
                  <span className="font-display text-[0.8rem] font-semibold text-white">{s.name}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[0.65rem] leading-relaxed text-charcoal-400">
              Service areas drawn from company material. The complete scope of any engagement is agreed in writing.
            </p>
          </Reveal>
        </Container>
      </section>

      {/* Values / engineering philosophy */}
      <section className="relative overflow-hidden bg-mist-50 py-20 sm:py-28">
        <Container className="relative">
          <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-20">
            <div className="lg:sticky lg:top-28">
              <Reveal>
                <SectionHeading
                  eyebrow="Engineering philosophy"
                  title={
                    <>
                      The machine is
                      <br />
                      only half the job.
                    </>
                  }
                  intro="A specification is a promise about performance. The way it is presented, sold, installed and supported is what makes that promise credible."
                />
                <div className="mt-7 rounded-sm border border-charcoal-200 bg-white p-6">
                  <p className="font-display text-lg font-semibold leading-snug tracking-tight text-graphite-950">
                    "Precision is not a finish. It is the discipline of matching the equipment to the duty — and being
                    honest about what is known."
                  </p>
                  <p className="mt-3 font-mono text-[0.55rem] uppercase tracking-[0.18em] text-charcoal-600">
                    HYCOTEX operating principle
                  </p>
                </div>
              </Reveal>
            </div>

            <div className="space-y-px overflow-hidden rounded-sm border border-charcoal-200 bg-charcoal-200">
              {values.map((v, i) => (
                <Reveal key={v.k} delay={Math.min(i * 0.06, 0.24)}>
                  <div className="group grid gap-4 bg-white p-6 transition-colors hover:bg-mist-50 sm:grid-cols-[3rem_1fr] sm:p-7">
                    <span className="flex h-10 w-10 items-center justify-center rounded-sm bg-graphite-950 text-teal-300">
                      <v.icon className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                    </span>
                    <div>
                      <div className="flex items-baseline gap-3">
                        <span className="font-mono text-[0.58rem] tracking-[0.18em] text-charcoal-600">{String(i + 1).padStart(2, '0')}</span>
                        <h3 className="font-display text-lg font-bold tracking-tight text-graphite-950">{v.k}</h3>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-charcoal-600">{v.v}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* Addresses */}
      <section className="border-t border-charcoal-200 bg-white py-16 sm:py-20">
        <Container className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <Reveal>
            <SectionHeading eyebrow="Where to find us" title="Two addresses, one company." />
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-2">
            {[addresses.business, addresses.registered].map((a, i) => (
              <Reveal key={a.label} delay={i * 0.06}>
                <article className="h-full rounded-sm border border-charcoal-200 bg-mist-50 p-6">
                  <MapPin className="h-5 w-5 text-teal-600" strokeWidth={1.6} aria-hidden="true" />
                  <h3 className="mt-4 font-display text-base font-bold text-graphite-950">{a.label}</h3>
                  <address className="mt-2 space-y-1 text-sm not-italic leading-relaxed text-charcoal-600">
                    {a.lines.map((l) => (
                      <span key={l} className="block">
                        {l}
                      </span>
                    ))}
                  </address>
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <CtaBand
        title="Want to know how we would approach your requirement?"
        text="Send the application or equipment details. We will respond with a clear next step — and tell you what still needs to be confirmed."
      />
    </>
  );
}

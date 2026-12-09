import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Boxes,
  Cpu,
  FileText,
  Gauge,
  MapPin,
  MessageCircle,
  Phone,
  Ruler,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { Magnetic } from '@/components/ui/Magnetic';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { CategoryCard } from '@/components/catalogue/CategoryCard';
import { EquipmentGlyph } from '@/components/catalogue/EquipmentGlyph';
import { HeroPump } from '@/components/home/HeroPump';
import { PumpStorySection } from '@/components/pump/PumpStorySection';
import { DeferredPumpExplorer } from '@/components/pump/DeferredPumpExplorer';
import { OwnerProfileSection } from '@/components/corporate/OwnerProfileSection';
import { CompanyVideoSection } from '@/components/corporate/CompanyVideoSection';
import { LetaniaSection } from '@/components/corporate/LetaniaSection';
import { StaffSection } from '@/components/corporate/StaffSection';
import { featuredProfiles } from '@/data/equipment';
import { siteConfig } from '@/config/site';
import { generalEnquiryLink } from '@/lib/whatsapp';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

const ease = [0.22, 1, 0.36, 1] as const;

const headline = ['ENGINEERING', 'WITHOUT', 'LIMITS.'];

const marqueeItems = [
  'Centrifugal pumps',
  'Industrial motors',
  'Process valves',
  'Compressed air',
  'Power generation',
  'Construction machinery',
  'Mechanical spares',
  'Engineering support',
];

const principles = [
  {
    n: '01',
    title: 'Specification before stock number',
    text: 'Flow, head, fluid, supply and installation come first. We define the duty with you, then identify equipment that meets it — never the other way round.',
  },
  {
    n: '02',
    title: 'Verified details, honest labels',
    text: 'Prices carry a verification date. Imagery is labelled as actual, manufacturer-supplied or illustrative. We do not publish claims we cannot support.',
  },
  {
    n: '03',
    title: 'One line to the technical team',
    text: 'Call or message directly. The people answering can discuss the equipment, the application and the next practical step.',
  },
  {
    n: '04',
    title: 'Support after the equipment lands',
    text: 'Installation, maintenance and replacement-part support are part of the offer — not an afterthought once the invoice is settled.',
  },
];

const applications = [
  {
    art: 'pump' as const,
    title: 'Water & process transfer',
    text: 'Pumping, circulation and process duties across industrial and utility systems.',
    tags: ['Centrifugal pumps', 'Multistage', 'Valves'],
    to: '/products/centrifugal-pumps',
  },
  {
    art: 'generator' as const,
    title: 'Power & driven equipment',
    text: 'Motors, generator sets and the power arrangements that keep plant running.',
    tags: ['Motors', 'Generators', 'Controls'],
    to: '/products/generators',
  },
  {
    art: 'machinery' as const,
    title: 'Construction & site works',
    text: 'Machinery and engineering support for site preparation, works and logistics.',
    tags: ['Site machinery', 'Dewatering', 'Support'],
    to: '/products/construction-machinery',
  },
];

const solutionFeatures = [
  {
    n: '01',
    title: 'Engineering services',
    text: 'Engineering works and technical support for industrial operations — scoped around the plant, the process and the outcome you need.',
    icon: Wrench,
    services: ['Engineering services', 'Engineering planning and design', 'Waterproofing and protective works'],
    art: 'pump' as const,
    to: '/services',
  },
  {
    n: '02',
    title: 'Equipment supply & installation',
    text: 'Industrial equipment sourced to a defined specification, delivered and installed as part of the same accountable scope.',
    icon: Boxes,
    services: ['Equipment supply and installation', 'Pumps and centrifugal machines', 'Construction and project execution'],
    art: 'valve' as const,
    to: '/products',
  },
  {
    n: '03',
    title: 'Maintenance & technical support',
    text: 'Practical support for equipment already in service: fault-finding, maintenance planning and correctly identified replacement parts.',
    icon: ShieldCheck,
    services: ['Maintenance and technical support', 'Mechanical equipment and spare parts', 'Technical consultancy'],
    art: 'spares' as const,
    to: '/products/mechanical-and-spares',
  },
];

export default function Home() {
  useDocumentTitle(
    'Engineering Without Limits',
    'Precision-engineered industrial solutions, pumps and equipment supply from Port Harcourt, Nigeria. Specification-led engineering and direct technical support.',
  );

  return (
    <>
      {/* ============================================================ HERO */}
      <section className="on-dark relative min-h-[100svh] overflow-hidden bg-graphite-950 text-white">
        <div className="pointer-events-none absolute inset-0 bg-blueprint opacity-60" aria-hidden="true" />
        <div
          className="pointer-events-none absolute right-[-18%] top-[-22%] h-[52rem] w-[52rem] rounded-full bg-[radial-gradient(circle,rgba(7,93,232,0.24)_0%,rgba(7,93,232,0.06)_42%,transparent_68%)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute bottom-[-24%] left-[-14%] h-[40rem] w-[40rem] rounded-full bg-[radial-gradient(circle,rgba(255,121,31,0.08)_0%,transparent_62%)]"
          aria-hidden="true"
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-graphite-950 to-transparent" aria-hidden="true" />

        {/* side rails */}
        <div className="pointer-events-none absolute inset-y-0 left-5 hidden items-center xl:flex" aria-hidden="true">
          <span className="font-mono text-[0.55rem] uppercase tracking-[0.3em] text-charcoal-400 [writing-mode:vertical-rl]">
            Port Harcourt · 04.8153° N / 07.0493° E
          </span>
        </div>
        <div className="pointer-events-none absolute inset-y-0 right-5 hidden items-center xl:flex" aria-hidden="true">
          <span className="font-mono text-[0.55rem] uppercase tracking-[0.3em] text-charcoal-400 [writing-mode:vertical-rl]">
            Pumps · Motors · Valves · Power · Support
          </span>
        </div>

        <Container className="relative grid min-h-[100svh] items-center gap-8 pb-16 pt-28 sm:pt-32 lg:grid-cols-[1.02fr_1fr] lg:gap-10 lg:pb-12 lg:pt-24">
          <div className="relative z-10 max-w-2xl">
            <motion.p
              initial={{ y: 10 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.6, ease, delay: 0.1 }}
              className="mb-7 flex flex-wrap items-center gap-3 font-mono text-[0.62rem] uppercase tracking-[0.26em] text-teal-300"
            >
              <span className="inline-flex items-center gap-2 rounded-sm border border-teal-400/30 bg-teal-500/10 px-2.5 py-1.5 text-teal-200">
                <span className="h-1.5 w-1.5 rounded-full bg-ember-500" aria-hidden="true" />
                HYCOTEX NIGERIA LIMITED
              </span>
              <span className="hidden text-charcoal-400 sm:inline">/</span>
              <span className="text-charcoal-400">Industrial engineering</span>
            </motion.p>

            <h1 className="font-display text-[clamp(2.9rem,7.2vw,5.6rem)] font-extrabold leading-[0.92] tracking-[-0.055em]">
              {headline.map((line, i) => (
                <span key={line} className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
                  <motion.span
                    className={`block ${i === 2 ? 'text-gradient-steel' : '!text-white'}`}
                    initial={{ y: '112%' }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.95, ease, delay: 0.18 + i * 0.13 }}
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
            </h1>

            <motion.p
              initial={{ y: 12 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.6, ease, delay: 0.45 }}
              className="mt-7 max-w-lg text-[0.98rem] leading-relaxed text-charcoal-300 sm:text-lg"
            >
              Precision-engineered industrial solutions built for performance, reliability and the demands of modern
              industry.
            </motion.p>

            <motion.div
              initial={{ y: 12 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.55, ease, delay: 0.55 }}
              className="mt-9 flex flex-wrap gap-3"
            >
              <Magnetic strength={10}>
                <Button to="/services" size="lg">
                  Explore our solutions
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Button>
              </Magnetic>
              <Magnetic strength={8}>
                <Button to="/products" variant="outlineLight" size="lg">
                  Discover our machinery
                </Button>
              </Magnetic>
            </motion.div>

            <motion.div initial={false} animate={{ opacity: 1 }} transition={{ duration: 0.4, delay: 0.6 }}
              className="mt-12 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-5"
            >
              {[
                { k: 'Discipline', v: 'Specification-led' },
                { k: 'Coverage', v: 'Equipment + service' },
                { k: 'Base', v: 'Port Harcourt' },
              ].map((s) => (
                <div key={s.k}>
                  <p className="font-mono text-[0.55rem] uppercase tracking-[0.2em] text-charcoal-400">{s.k}</p>
                  <p className="mt-1.5 font-display text-[0.82rem] font-semibold text-white">{s.v}</p>
                </div>
              ))}
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, ease, delay: 0.3 }}
            className="relative z-0"
          >
            <HeroPump />
          </motion.div>
        </Container>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between px-5 pb-5 sm:px-8 lg:px-10">
          <span className="flex items-center gap-2 font-mono text-[0.55rem] uppercase tracking-[0.22em] text-charcoal-400">
            <ArrowDown className="h-3 w-3 animate-bounce text-teal-400" aria-hidden="true" />
            Scroll to explore
          </span>
          <span className="hidden font-mono text-[0.55rem] uppercase tracking-[0.22em] text-charcoal-400 sm:block">
            Procedural assembly · Illustrative
          </span>
        </div>
      </section>

      {/* ================================================== CAPABILITY MARQUEE */}
      <div className="on-dark relative overflow-hidden border-y border-white/10 bg-graphite-900 py-3.5">
        <div className="flex w-max animate-marquee items-center gap-10 whitespace-nowrap">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex items-center gap-10" aria-hidden={copy === 1}>
              {marqueeItems.map((item) => (
                <span key={`${copy}-${item}`} className="flex items-center gap-10 font-mono text-[0.6rem] uppercase tracking-[0.24em] text-charcoal-400">
                  {item}
                  <span className="h-1 w-1 rounded-full bg-ember-500/80" aria-hidden="true" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ====================================================== MANIFESTO */}
      <section className="relative overflow-hidden bg-mist-50 py-20 sm:py-28">
        <div className="pointer-events-none absolute inset-0 bg-blueprint-light opacity-60" aria-hidden="true" />
        <Container className="relative grid gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
          <Reveal>
            <p className="mb-6 flex items-center gap-3 font-mono text-[0.62rem] uppercase tracking-[0.24em] text-teal-700">
              <span className="h-px w-10 bg-teal-600/60" aria-hidden="true" />
              The HYCOTEX approach
            </p>
            <h2 className="max-w-2xl font-display text-[clamp(2rem,4.4vw,3.5rem)] font-extrabold leading-[1.02] tracking-[-0.045em] text-graphite-950">
              Industrial equipment is not a commodity.
              <span className="text-charcoal-500"> It is a specification.</span>
            </h2>
            <p className="mt-7 max-w-xl text-base leading-relaxed text-charcoal-600 sm:text-lg">
              HYCOTEX supplies pumps, motors, valves and industrial equipment — and the engineering support that makes
              them work together. Every enquiry begins with the duty, not a catalogue number.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button to="/about" variant="outline">
                About the company
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button to="/projects" variant="ghost">
                Applications we support
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="lg:pt-4">
            <div className="rounded-sm border border-charcoal-200 bg-white p-2 shadow-lift">
              <div className="relative overflow-hidden rounded-sm bg-graphite-950 p-6 text-white sm:p-8">
                <div className="pointer-events-none absolute inset-0 bg-blueprint opacity-60" aria-hidden="true" />
                <div className="relative">
                  <p className="font-mono text-[0.58rem] uppercase tracking-[0.22em] text-teal-300">A specification, not a guess</p>
                  <ol className="mt-6 space-y-5">
                    {[
                      { icon: Ruler, k: 'Define the duty', v: 'Flow, head, fluid, supply, site conditions.' },
                      { icon: Gauge, k: 'Match the equipment', v: 'Type, materials, driver and controls.' },
                      { icon: BadgeCheck, k: 'Confirm the offer', v: 'Price, availability and lead time in writing.' },
                    ].map((step, i) => (
                      <li key={step.k} className="flex gap-4">
                        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-white/12 bg-white/[0.04] text-teal-300">
                          <step.icon className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                        </span>
                        <div className="flex-1 border-b border-white/10 pb-4">
                          <p className="font-mono text-[0.55rem] uppercase tracking-[0.18em] text-charcoal-400">
                            Step {String(i + 1).padStart(2, '0')}
                          </p>
                          <p className="mt-1 font-display text-sm font-semibold text-white">{step.k}</p>
                          <p className="mt-0.5 text-[0.78rem] leading-relaxed text-charcoal-400">{step.v}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                  <div className="mt-6 flex items-center justify-between rounded-sm border border-teal-400/20 bg-teal-500/10 px-4 py-3">
                    <span className="font-mono text-[0.55rem] uppercase tracking-[0.18em] text-teal-200">Ready to specify?</span>
                    <Link to="/quotation" className="inline-flex items-center gap-1.5 font-display text-xs font-semibold text-white hover:text-teal-200">
                      Start an enquiry <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* ================================================ ENGINEERING REVEALED */}
      <PumpStorySection />

      {/* =========================================== INTERACTIVE ENGINEERING */}
      <section id="engineering-explorer" className="on-dark relative overflow-hidden bg-graphite-950 py-20 text-white sm:py-24">
        <div className="pointer-events-none absolute inset-0 bg-blueprint opacity-40" aria-hidden="true" />
        <div className="pointer-events-none absolute left-1/2 top-0 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-teal-500/10 blur-[100px]" aria-hidden="true" />
        <Container className="relative">
          <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-end">
            <Reveal>
              <SectionHeading
                tone="dark"
                index="03"
                eyebrow="Interactive engineering"
                title={
                  <>
                    Inspect the
                    <br />
                    machine.
                  </>
                }
                intro="Rotate the assembly, open it out, and select any component to understand what it does. This is a genuine live 3D model — not a video, and not a stock product claim."
              />
            </Reveal>
            <Reveal delay={0.1} className="lg:justify-self-end">
              <div className="grid max-w-md grid-cols-2 gap-2">
                {[
                  { icon: Cpu, k: 'Live Three.js', v: 'Real geometry' },
                  { icon: Boxes, k: '15 components', v: 'Selectable' },
                  { icon: FileText, k: 'General notes', v: 'Not a spec sheet' },
                  { icon: BadgeCheck, k: 'Reduced motion', v: 'Respected' },
                ].map((f) => (
                  <div key={f.k} className="rounded-sm border border-white/10 bg-white/[0.03] p-3.5">
                    <f.icon className="h-4 w-4 text-teal-400" strokeWidth={1.6} aria-hidden="true" />
                    <p className="mt-2 font-display text-xs font-semibold text-white">{f.k}</p>
                    <p className="font-mono text-[0.52rem] uppercase tracking-[0.16em] text-charcoal-400">{f.v}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.08} className="mt-10">
            <DeferredPumpExplorer />
          </Reveal>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="max-w-xl text-[0.68rem] leading-relaxed text-charcoal-400">
              The assembly is a procedural, illustrative engineering model built for this site. Component descriptions
              are general and do not represent a HYCOTEX product specification.
            </p>
            <Button to="/quotation" variant="outlineLight" size="sm">
              Discuss a real pump duty
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
        </Container>
      </section>

      {/* ======================================================== CATALOGUE */}
      <section className="relative overflow-hidden bg-mist-50 py-20 sm:py-28">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-8">
            <Reveal>
              <SectionHeading
                index="04"
                eyebrow="Machinery catalogue"
                title={
                  <>
                    Equipment, organised
                    <br />
                    by duty.
                  </>
                }
                intro="Sourcing profiles for the equipment families we supply and support. These are not stock listings — each unit is specified, confirmed and quoted against your application."
              />
            </Reveal>
            <Reveal delay={0.08}>
              <Button to="/products" variant="outline">
                Full machinery catalogue
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Reveal>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProfiles.map((p, i) => (
              <Reveal key={p.slug} delay={Math.min(i * 0.05, 0.25)}>
                <CategoryCard profile={p} index={i + 1} />
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-8">
            <div className="flex flex-col justify-between gap-4 rounded-sm border border-charcoal-200 bg-white px-5 py-4 sm:flex-row sm:items-center">
              <p className="text-xs leading-relaxed text-charcoal-600">
                <span className="font-semibold text-graphite-950">A note on availability.</span> Category entries
                describe equipment families, not items in stock. Brand, model, capacity and lead time are confirmed in
                your quotation.
              </p>
              <Button to="/contact" variant="ghost" size="sm">
                Ask a question
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* ======================================================== SOLUTIONS */}
      <section className="on-dark relative overflow-hidden bg-graphite-950 py-20 text-white sm:py-28">
        <div className="pointer-events-none absolute inset-0 bg-blueprint opacity-40" aria-hidden="true" />
        <Container className="relative">
          <Reveal>
            <SectionHeading
              tone="dark"
              index="05"
              eyebrow="Engineering solutions"
              title={
                <>
                  Technical capability,
                  <br />
                  delivered as one scope.
                </>
              }
              intro="Engineering work, equipment supply and support are connected. You deal with one technical team from definition through to operation."
            />
          </Reveal>

          <div className="mt-14 space-y-px overflow-hidden rounded-sm border border-white/10 bg-white/10">
            {solutionFeatures.map((f, i) => {
              return (
                <Reveal key={f.n} delay={Math.min(i * 0.06, 0.2)}>
                  <article className="group grid gap-8 bg-graphite-950 p-6 transition-colors duration-300 hover:bg-graphite-900 sm:p-9 lg:grid-cols-[0.8fr_1.2fr_0.7fr] lg:items-center">
                    <div className="flex items-start gap-5">
                      <span className="font-display text-4xl font-extrabold leading-none tracking-tighter text-white/70">{f.n}</span>
                      <div>
                        <p className="inline-flex items-center gap-2 font-mono text-[0.58rem] uppercase tracking-[0.2em] text-teal-300">
                          <f.icon className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                          Capability
                        </p>
                        <h3 className="mt-2 font-display text-xl font-bold tracking-tight !text-white sm:text-2xl">{f.title}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-charcoal-400">{f.text}</p>
                      </div>
                    </div>

                    <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                      {f.services.map((s) => (
                        <li key={s} className="flex items-start gap-2 text-[0.78rem] text-charcoal-300">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-teal-400" aria-hidden="true" />
                          {s}
                        </li>
                      ))}
                    </ul>

                    <div className="flex items-center justify-between gap-4 lg:flex-col lg:items-end">
                      <div className="hidden h-20 w-32 text-silver/60 lg:block">
                        <EquipmentGlyph art={f.art} />
                      </div>
                      <Link
                        to={f.to}
                        className="inline-flex items-center gap-2 rounded-sm border border-white/15 px-4 py-2.5 font-display text-xs font-semibold text-white transition-colors hover:border-teal-400 hover:text-teal-200"
                      >
                        Explore
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
          <p className="mt-4 text-[0.68rem] text-charcoal-400">
            Service categories are drawn from HYCOTEX company material. The complete scope of any engagement is
            confirmed in writing.
          </p>
        </Container>
      </section>

      {/* ======================================================= WHY HYCOTEX */}
      <section className="relative overflow-hidden bg-mist-50 py-20 sm:py-28">
        <div className="pointer-events-none absolute inset-0 bg-blueprint-light opacity-50" aria-hidden="true" />
        <Container className="relative grid gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Reveal>
              <SectionHeading
                index="06"
                eyebrow="Why HYCOTEX"
                title={
                  <>
                    How we keep
                    <br />
                    industrial buying
                    <br />
                    straightforward.
                  </>
                }
                intro="Industrial purchases carry risk. These commitments are built into how we specify, present and support equipment."
              />
              <div className="mt-8 flex items-center gap-3 rounded-sm border border-charcoal-200 bg-white p-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-sm bg-graphite-950 text-teal-300">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-mono text-[0.55rem] uppercase tracking-[0.18em] text-charcoal-600">Business location</p>
                  <p className="mt-0.5 text-xs font-medium text-graphite-900">Trans-Amadi Industrial Layout, Port Harcourt</p>
                </div>
              </div>
            </Reveal>
          </div>

          <div>
            {principles.map((p, i) => (
              <Reveal key={p.n} delay={Math.min(i * 0.06, 0.24)}>
                <div className="group grid gap-4 border-t border-charcoal-200 py-7 last:border-b sm:grid-cols-[4rem_1fr]">
                  <span className="font-mono text-[0.65rem] tracking-[0.18em] text-teal-700 transition-colors group-hover:text-ember-600">{p.n}</span>
                  <div>
                    <h3 className="font-display text-xl font-bold tracking-tight text-graphite-950 sm:text-2xl">{p.title}</h3>
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-charcoal-600">{p.text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
            <Reveal delay={0.1} className="mt-8">
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-sm bg-graphite-950 px-6 py-5 text-white">
                <div>
                  <p className="font-mono text-[0.55rem] uppercase tracking-[0.2em] text-teal-300">Direct line</p>
                  <p className="mt-1 font-display text-lg font-semibold">Speak to the technical team.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button href={siteConfig.contact.phoneHref} variant="secondary" size="sm">
                    <Phone className="h-3.5 w-3.5" aria-hidden="true" /> {siteConfig.contact.phoneDisplay}
                  </Button>
                  <Button href={generalEnquiryLink} variant="outlineLight" size="sm">
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" /> WhatsApp
                  </Button>
                </div>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* ====================================================== APPLICATIONS */}
      <section className="on-dark relative overflow-hidden bg-graphite-950 py-20 text-white sm:py-28">
        <div className="pointer-events-none absolute inset-0 bg-blueprint opacity-40" aria-hidden="true" />
        <Container className="relative">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <Reveal>
              <SectionHeading
                tone="dark"
                index="07"
                eyebrow="Applications"
                title={
                  <>
                    Where the equipment
                    <br />
                    has to perform.
                  </>
                }
                intro="Application areas we support. These are operating environments, not claims of completed projects — verified project case studies are published only with documentation and permission."
              />
            </Reveal>
            <Reveal delay={0.08}>
              <Button to="/projects" variant="outlineLight">
                Projects & applications
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Reveal>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {applications.map((a, i) => (
              <Reveal key={a.title} delay={Math.min(i * 0.07, 0.2)}>
                <Link
                  to={a.to}
                  className="group relative flex h-full flex-col overflow-hidden rounded-sm border border-white/10 bg-graphite-900/60 transition-all duration-300 hover:-translate-y-1 hover:border-teal-400/60"
                >
                  <div className="relative aspect-[16/10] overflow-hidden border-b border-white/10 bg-graphite-950">
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_55%_45%,rgba(7,93,232,0.18),transparent_70%)]" aria-hidden="true" />
                    <div className="absolute inset-0 text-silver/80 transition-transform duration-700 group-hover:scale-105">
                      <EquipmentGlyph art={a.art} title={`${a.title} — technical illustration`} />
                    </div>
                    <span className="absolute left-3 top-3 font-mono text-[0.55rem] uppercase tracking-[0.2em] text-charcoal-400">
                      Application {String(i + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display text-xl font-bold tracking-tight !text-white">{a.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-charcoal-400">{a.text}</p>
                    <div className="mt-5 flex flex-wrap gap-1.5">
                      {a.tags.map((t) => (
                        <span key={t} className="rounded-sm border border-white/10 px-2 py-1 font-mono text-[0.52rem] uppercase tracking-[0.14em] text-charcoal-300">
                          {t}
                        </span>
                      ))}
                    </div>
                    <span className="mt-6 inline-flex items-center gap-2 border-t border-white/10 pt-4 font-mono text-[0.55rem] uppercase tracking-[0.18em] text-teal-300">
                      View equipment family
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* ============================================================ ABOUT */}
      <section className="relative overflow-hidden bg-mist-50 py-20 sm:py-28">
        <SlantTop />
        <Container className="relative grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-20">
          <Reveal>
            <SectionHeading
              index="08"
              eyebrow="About HYCOTEX"
              title={
                <>
                  An engineering and equipment business,
                  <br />
                  based in Port Harcourt.
                </>
              }
              intro="HYCOTEX NIGERIA LIMITED supplies industrial equipment and engineering services from Bedkana Yard on the Trans-Amadi Industrial Layout axis. The company's work spans equipment supply, engineering planning and technical support."
            />
            <div className="mt-8 flex flex-wrap gap-3">
              <Button to="/about" variant="primary">
                About the company
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button to="/contact" variant="outline">
                Contact details
              </Button>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="rounded-sm border border-charcoal-200 bg-white p-6 shadow-lift sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-[0.58rem] uppercase tracking-[0.22em] text-teal-700">Company facts</p>
                  <p className="mt-2 font-display text-lg font-bold text-graphite-950">HYCOTEX NIGERIA LIMITED</p>
                </div>
                <span className="rounded-sm bg-graphite-950 px-2.5 py-1 font-mono text-[0.52rem] uppercase tracking-[0.16em] text-teal-300">
                  Verified details
                </span>
              </div>
              <dl className="mt-6 divide-y divide-charcoal-100 border-y border-charcoal-100">
                {[
                  { k: 'Business location', v: siteConfig.addresses.business.lines.join(', ') },
                  { k: 'Registered address', v: siteConfig.addresses.registered.lines.join(', ') },
                  { k: 'Telephone', v: siteConfig.contact.phoneDisplay },
                  { k: 'WhatsApp', v: siteConfig.contact.whatsappDisplay },
                ].map((row) => (
                  <div key={row.k} className="grid gap-1 py-3 sm:grid-cols-[9.5rem_1fr] sm:gap-4">
                    <dt className="font-mono text-[0.55rem] uppercase tracking-[0.16em] text-charcoal-600">{row.k}</dt>
                    <dd className="text-xs leading-relaxed text-charcoal-700">{row.v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-[0.65rem] leading-relaxed text-charcoal-600">
                Company history, registrations and certifications are published only once confirmed. No awards or
                client claims are invented on this site.
              </p>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* ========================================================== CONTACT */}
      <section className="on-dark relative overflow-hidden bg-graphite-950 text-white">
        <div className="pointer-events-none absolute inset-0 bg-blueprint opacity-40" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-40 top-1/2 h-[34rem] w-[34rem] -translate-y-1/2 rounded-full bg-teal-600/15 blur-[120px]" aria-hidden="true" />
        <Container className="relative py-20 sm:py-24">
          <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <Reveal>
              <p className="mb-5 flex items-center gap-3 font-mono text-[0.62rem] uppercase tracking-[0.24em] text-teal-300">
                <span className="h-px w-8 bg-teal-400" aria-hidden="true" />
                Start a conversation
              </p>
              <h2 className="max-w-2xl font-display text-[clamp(2.2rem,5vw,4rem)] font-extrabold leading-[0.98] tracking-[-0.05em] !text-white">
                Tell us the duty.
                <br />
                <span className="text-charcoal-400">We will tell you what it needs.</span>
              </h2>
              <p className="mt-6 max-w-lg text-charcoal-300">
                Send a specification, ask for availability, or bring us a problem on site. The enquiry comes straight to
                the technical team.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Magnetic strength={8}>
                  <Button to="/quotation" size="lg">
                    Request a quotation
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </Magnetic>
                <Button href={generalEnquiryLink} variant="outlineLight" size="lg">
                  <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp the team
                </Button>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="grid gap-3">
                {[
                  { icon: Phone, k: 'Telephone', v: siteConfig.contact.phoneDisplay, href: siteConfig.contact.phoneHref, note: 'Direct call' },
                  { icon: MessageCircle, k: 'WhatsApp', v: siteConfig.contact.whatsappDisplay, href: generalEnquiryLink, note: 'Message the team' },
                  { icon: MapPin, k: 'Business location', v: 'Trans-Amadi Industrial Layout, Port Harcourt', href: undefined, note: 'Rivers State, Nigeria' },
                ].map((c) => {
                  const inner = (
                    <>
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-white/12 bg-white/[0.04] text-teal-300">
                        <c.icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="flex-1">
                        <span className="block font-mono text-[0.55rem] uppercase tracking-[0.18em] text-charcoal-400">{c.k}</span>
                        <span className="mt-1 block font-display text-sm font-semibold text-white">{c.v}</span>
                        <span className="mt-0.5 block text-[0.7rem] text-charcoal-400">{c.note}</span>
                      </span>
                      {c.href && <ArrowUpRight className="h-4 w-4 text-charcoal-400 transition-colors group-hover:text-teal-300" aria-hidden="true" />}
                    </>
                  );
                  return c.href ? (
                    <a
                      key={c.k}
                      href={c.href}
                      target={c.href.startsWith('http') ? '_blank' : undefined}
                      rel={c.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="group flex items-center gap-4 rounded-sm border border-white/10 bg-white/[0.03] p-4 transition-colors hover:border-teal-400/50 hover:bg-white/[0.06]"
                    >
                      {inner}
                    </a>
                  ) : (
                    <div key={c.k} className="flex items-center gap-4 rounded-sm border border-white/10 bg-white/[0.03] p-4">
                      {inner}
                    </div>
                  );
                })}
              </div>
              <p className="mt-3 text-[0.65rem] leading-relaxed text-charcoal-400">
                Reach us directly by telephone or WhatsApp. Every enquiry submitted through this site is saved in the
                HYCOTEX system with a reference; no email is required.
              </p>
            </Reveal>
          </div>
        </Container>
      </section>

      <OwnerProfileSection />
      <CompanyVideoSection />
      <LetaniaSection />
      <StaffSection />
    </>
  );
}

function SlantTop() {
  return (
    <div className="pointer-events-none absolute inset-x-0 -top-px h-10 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 bg-graphite-950" style={{ clipPath: 'polygon(0 0, 100% 0, 100% 0, 0 100%)' }} />
    </div>
  );
}

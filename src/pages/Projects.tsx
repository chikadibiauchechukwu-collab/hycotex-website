import { ArrowRight, Camera, CheckCircle2, FileCheck2, ShieldCheck } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { PageHero } from '@/components/ui/PageHero';
import { Button } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { EquipmentGlyph } from '@/components/catalogue/EquipmentGlyph';
import { CtaBand } from '@/components/ui/CtaBand';
import { ServiceIcon } from '@/components/ui/ServiceIcon';
import { projects } from '@/data/projects';
import { services } from '@/data/services';
import type { EquipmentArtKey } from '@/data/equipment';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

const environments: Array<{ art: EquipmentArtKey; title: string; text: string; tags: string[] }> = [
  {
    art: 'pump',
    title: 'Water & process plants',
    text: 'Transfer, circulation and process duties where the pump has to match a real operating point.',
    tags: ['Pumping', 'Process transfer', 'Circulation'],
  },
  {
    art: 'generator',
    title: 'Power & utilities',
    text: 'Motors, generation and the supporting equipment that keeps a facility running through demand and outage.',
    tags: ['Motors', 'Generation', 'Backup power'],
  },
  {
    art: 'machinery',
    title: 'Construction & infrastructure',
    text: 'Site machinery, dewatering and engineering support through the delivery of works.',
    tags: ['Site works', 'Dewatering', 'Machinery'],
  },
  {
    art: 'valve',
    title: 'Flow control & pipework',
    text: 'Isolation, regulation and connections where pressure class and material have to be right.',
    tags: ['Valves', 'Fittings', 'Manifolds'],
  },
  {
    art: 'compressor',
    title: 'Compressed air & gas',
    text: 'Workshop, process and instrument air systems sized around the real demand profile.',
    tags: ['Compressors', 'Air treatment', 'Receivers'],
  },
  {
    art: 'spares',
    title: 'Maintenance & overhaul',
    text: 'Correctly identified parts and technical support for equipment already in service.',
    tags: ['Spares', 'Overhaul', 'Support'],
  },
];

const publishingRules = [
  { icon: FileCheck2, k: 'Documented', v: 'Genuine project details, equipment scope and outcomes are recorded.' },
  { icon: Camera, k: 'Photographed', v: 'Real site photography is available — no stock images presented as our work.' },
  { icon: ShieldCheck, k: 'Permitted', v: 'The client or project owner has given permission to publish.' },
];

export default function Projects() {
  useDocumentTitle(
    'Projects and applications',
    'Industrial applications HYCOTEX supports — water and process, power, construction and flow control. Verified projects are published only with documentation and permission.',
  );

  return (
    <>
      <PageHero
        eyebrow="Projects & applications"
        title="WHERE THE EQUIPMENT HAS TO PERFORM."
        index="05"
        intro="Application environments we support, and the standards we apply before publishing a project. Verified case studies appear only when the details, photography and permission are in place."
      >
        <Button to="/products" size="lg">
          Explore the machinery
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </PageHero>

      <section className="relative overflow-hidden bg-mist-50 py-16 sm:py-24">
        <div className="pointer-events-none absolute inset-0 bg-blueprint-light opacity-40" aria-hidden="true" />
        <Container className="relative">
          <Reveal>
            <SectionHeading
              eyebrow="Application environments"
              title="The conditions the specification has to survive."
              intro="These are the operating environments the equipment and services are selected for — not a record of completed projects."
            />
          </Reveal>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {environments.map((e, i) => (
              <Reveal key={e.title} delay={Math.min(i * 0.05, 0.25)}>
                <article className="group flex h-full flex-col overflow-hidden rounded-sm border border-charcoal-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-teal-500/50 hover:shadow-lift">
                  <div className="relative aspect-[16/10] overflow-hidden border-b border-charcoal-100 bg-graphite-950">
                    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_55%_45%,rgba(7,93,232,0.18),transparent_70%)]" aria-hidden="true" />
                    <div className="absolute inset-0 text-silver/85 transition-transform duration-700 group-hover:scale-105">
                      <EquipmentGlyph art={e.art} title={`${e.title} — technical illustration`} />
                    </div>
                    <span className="absolute left-3 top-3 font-mono text-[0.55rem] uppercase tracking-[0.2em] text-charcoal-400">
                      Environment {String(i + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h2 className="font-display text-lg font-bold tracking-tight text-graphite-950">{e.title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-charcoal-600">{e.text}</p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {e.tags.map((t) => (
                        <span key={t} className="rounded-sm border border-charcoal-200 px-2 py-1 font-mono text-[0.52rem] uppercase tracking-[0.14em] text-charcoal-600">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="on-dark relative overflow-hidden bg-graphite-950 py-16 text-white sm:py-24">
        <div className="pointer-events-none absolute inset-0 bg-blueprint opacity-40" aria-hidden="true" />
        <Container className="relative">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <Reveal>
              <SectionHeading
                tone="dark"
                eyebrow="Project gallery"
                title={
                  <>
                    No projects published
                    <br />
                    yet.
                  </>
                }
                intro="We do not populate this gallery with stock photography or invented case studies. When a project can be documented and shared with permission, it will be published here in full."
              />
              <div className="mt-7 rounded-sm border border-dashed border-white/15 bg-white/[0.03] p-5">
                <p className="font-mono text-[0.55rem] uppercase tracking-[0.18em] text-teal-300">Current status</p>
                <p className="mt-2 text-sm leading-relaxed text-charcoal-300">
                  Project case studies are published only when scope, documentation and the project
                  owner's permission are all confirmed. None are published here yet — site photographs
                  of waterproofing work are shown in the machinery catalogue.
                </p>
              </div>
            </Reveal>

            <div className="space-y-px overflow-hidden rounded-sm border border-white/10 bg-white/10">
              {publishingRules.map((r) => (
                <Reveal key={r.k}>
                  <div className="flex gap-4 bg-graphite-950 p-6">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-white/12 bg-white/[0.04] text-teal-300">
                      <r.icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="flex items-center gap-2 font-display text-base font-semibold text-white">
                        {r.k}
                        <CheckCircle2 className="h-3.5 w-3.5 text-teal-400" aria-hidden="true" />
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-charcoal-400">{r.v}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
              <Reveal>
                <div className="bg-graphite-950 p-6">
                  <p className="text-[0.68rem] leading-relaxed text-charcoal-400">
                    If you are a HYCOTEX client and would like a project considered for publication, contact the team.
                    Publication always requires the project owner's permission.
                  </p>
                  <Button to="/contact" variant="outlineLight" className="mt-4">
                    Contact the team
                  </Button>
                </div>
              </Reveal>
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-mist-50 py-16 sm:py-20">
        <Container>
          <Reveal>
            <SectionHeading
              eyebrow="Capabilities"
              title="Areas we work in."
              intro="Service areas from company material. This is a statement of the work HYCOTEX provides, not a record of completed projects."
            />
          </Reveal>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => (
              <li key={s.slug} className="flex items-center gap-4 rounded-sm border border-charcoal-200 bg-white p-5 transition-colors hover:border-teal-500/50">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-graphite-950 text-teal-300">
                  <ServiceIcon slug={s.slug} className="h-5 w-5" />
                </span>
                <span className="font-display text-sm font-semibold text-graphite-950">{s.name}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[0.68rem] text-charcoal-600">
            {projects.length === 0
              ? 'Verified project entries: 0. This count is shown deliberately.'
              : `${projects.length} verified project entries published.`}
          </p>
        </Container>
      </section>

      <CtaBand
        title="Have a project that needs equipment or engineering support?"
        text="Share the scope and the site conditions. We will respond with the questions that matter and a practical next step."
      />
    </>
  );
}

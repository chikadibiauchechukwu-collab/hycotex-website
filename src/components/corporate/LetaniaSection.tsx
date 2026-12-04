import { ArrowRight, Building2, MapPin } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { Button } from '@/components/ui/Button';
import { siteConfig } from '@/config/site';

/**
 * Editable content structure for Letania Nigeria Limited.
 * Update these fields as verified company details, activities, and photos are supplied.
 */
export const letaniaProfile = {
  name: siteConfig.sisterCompany.name,
  eyebrow: 'Co-Located Enterprise',
  headline: 'LETANIA NIGERIA LIMITED',
  introduction:
    'Operating alongside HYCOTEX Nigeria Limited from the same Port Harcourt industrial premises under the ownership of Mr. Hygenius Chidi Anyanwu.',
  note: 'Detailed operational scope, product lines, and service specifications for Letania Nigeria Limited will be published here as verified documentation is confirmed.',
};

/**
 * Distinct corporate presentation for Letania Nigeria Limited within the
 * established HYCOTEX design system.
 */
export function LetaniaSection() {
  return (
    <section className="relative border-t border-white/10 bg-graphite-900/60 py-24 lg:py-32">
      <Container>
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-16">
          <Reveal className="lg:col-span-7">
            <p className="font-mono text-[0.68rem] uppercase tracking-[0.22em] text-orange-400">
              {letaniaProfile.eyebrow}
            </p>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              {letaniaProfile.headline}
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-charcoal-200">
              {letaniaProfile.introduction}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-charcoal-400">
              {letaniaProfile.note}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Button to="/contact?company=letania" variant="primary">
                Enquire with Letania <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-5">
            <div className="rounded-sm border border-white/10 bg-graphite-950 p-6 sm:p-8">
              <div className="flex items-center gap-3 text-teal-400">
                <Building2 className="h-5 w-5" aria-hidden="true" />
                <span className="font-mono text-[0.68rem] uppercase tracking-[0.18em]">
                  Corporate Summary
                </span>
              </div>
              <dl className="mt-6 space-y-5 border-t border-white/10 pt-6 text-sm">
                <div>
                  <dt className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-charcoal-400">
                    Registered Entity
                  </dt>
                  <dd className="mt-1 font-medium text-white">{letaniaProfile.name}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-charcoal-400">
                    Ownership
                  </dt>
                  <dd className="mt-1 text-charcoal-200">{siteConfig.owner.name}</dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1.5 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-charcoal-400">
                    <MapPin className="h-3.5 w-3.5 text-orange-400" aria-hidden="true" />
                    Shared Premises
                  </dt>
                  <dd className="mt-1 text-charcoal-200">
                    {siteConfig.addresses.business.lines.join(', ')}
                  </dd>
                </div>
              </dl>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

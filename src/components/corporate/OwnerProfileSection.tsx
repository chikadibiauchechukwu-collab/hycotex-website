import { Mail, MessageCircle, Phone } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { siteConfig } from '@/config/site';
import { generalEnquiryLink } from '@/lib/whatsapp';

/**
 * Editorial profile introducing Mr. Hygenius Chidi Anyanwu as the owner of
 * both HYCOTEX Nigeria Limited and Letania Nigeria Limited.
 */
export function OwnerProfileSection() {
  return (
    <section className="relative border-t border-white/10 bg-graphite-950 py-24 lg:py-32">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-sm border border-white/10 bg-graphite-900">
              <img
                src={siteConfig.owner.portrait}
                alt={`${siteConfig.owner.name} — ${siteConfig.owner.role}`}
                loading="lazy"
                className="aspect-[4/5] w-full object-cover object-top"
              />
              <div className="border-t border-white/10 bg-graphite-950/90 px-5 py-4">
                <p className="font-mono text-[0.65rem] uppercase tracking-[0.18em] text-teal-400">
                  Ownership &amp; Leadership
                </p>
                <p className="mt-1 font-display text-lg font-semibold text-white">
                  {siteConfig.owner.name}
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-7">
            <p className="font-mono text-[0.68rem] uppercase tracking-[0.22em] text-orange-400">
              Leadership
            </p>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              THE VISION BEHIND THE BUSINESSES.
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-charcoal-200">
              Introducing <span className="font-medium text-white">{siteConfig.owner.name}</span>,
              the owner behind <span className="font-medium text-white">HYCOTEX Nigeria Limited</span>{' '}
              and <span className="font-medium text-white">Letania Nigeria Limited</span>.
            </p>
            <p className="mt-4 text-base leading-relaxed text-charcoal-300">
              Operating from the same industrial premises in Port Harcourt, both companies are
              guided by a commitment to dependable technical execution, honest specification, and
              direct accountability to the clients and industries they serve.
            </p>

            <div className="mt-8 grid gap-4 border-t border-white/10 pt-8 sm:grid-cols-2">
              <div>
                <p className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-charcoal-400">
                  Role
                </p>
                <p className="mt-1.5 text-sm font-medium text-white">{siteConfig.owner.role}</p>
              </div>
              <div>
                <p className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-charcoal-400">
                  Direct Contact
                </p>
                <div className="mt-1.5 flex flex-col gap-2">
                  <a
                    href={siteConfig.contact.phoneHref}
                    className="inline-flex items-center gap-2 text-sm font-medium text-teal-400 transition-colors hover:text-teal-300"
                  >
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    {siteConfig.contact.phoneDisplay}
                  </a>
                  <a
                    href={generalEnquiryLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-medium text-teal-400 transition-colors hover:text-teal-300"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    WhatsApp the team
                  </a>
                  {siteConfig.publicEmail.enabled && (
                    <a
                      href={`mailto:${siteConfig.publicEmail.address}`}
                      className="inline-flex items-center gap-2 break-all text-sm font-medium text-teal-400 transition-colors hover:text-teal-300"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      {siteConfig.publicEmail.address}
                    </a>
                  )}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

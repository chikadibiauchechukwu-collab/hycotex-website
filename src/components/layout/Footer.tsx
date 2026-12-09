import { Link } from 'react-router-dom';
import { ArrowUpRight, Mail, MapPin, Phone, MessageCircle } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Logo } from '@/components/brand/Logo';
import { siteConfig } from '@/config/site';
import { generalEnquiryLink } from '@/lib/whatsapp';
import { MARKETPLACE_CATEGORIES } from '@/data/marketplace';
import { useCookieConsent } from '@/context/CookieConsentContext';

const exploreLinks = [
  { to: '/about', label: 'About HYCOTEX' },
  { to: '/services', label: 'Engineering solutions' },
  { to: '/products', label: 'Machinery catalogue' },
  { to: '/projects', label: 'Projects & applications' },
  { to: '/quotation', label: 'Request a quotation' },
  { to: '/contact', label: 'Contact' },
];

export function Footer() {
  const { contact, addresses } = siteConfig;
  const { openSettings } = useCookieConsent();
  return (
    <footer className="relative overflow-hidden bg-graphite-950 text-charcoal-300">
      <div className="h-px bg-gradient-to-r from-transparent via-teal-500/70 to-transparent" aria-hidden="true" />

      {/* conversion strip */}
      <div className="border-b border-white/10">
        <Container className="flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-mono text-[0.62rem] uppercase tracking-[0.24em] text-teal-300">Start a specification</p>
            <p className="mt-2 max-w-xl font-display text-xl font-semibold tracking-tight text-white sm:text-2xl">
              Tell us the duty. We will tell you what the equipment needs to be.
            </p>
          </div>
          <Link
            to="/quotation"
            className="group inline-flex items-center gap-3 self-start rounded-sm border border-white/20 px-5 py-3 font-display text-sm font-semibold text-white transition-colors hover:border-teal-400 hover:text-teal-200"
          >
            Request a quotation
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
          </Link>
        </Container>
      </div>

      <Container className="relative grid gap-12 py-14 md:grid-cols-2 lg:grid-cols-[1.25fr_0.8fr_0.9fr_1fr] lg:gap-10 lg:py-16">
        <div>
          <Logo tone="light" showTagline />
          <p className="mt-6 max-w-xs text-sm leading-relaxed">
            Engineering services and industrial equipment supply from Port Harcourt, Rivers State — built around
            specification, verification and direct technical support.
          </p>
          <div className="mt-6 inline-flex items-center gap-2 rounded-sm border border-white/10 bg-white/[0.03] px-3 py-2 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-charcoal-300">
            <span className="h-1.5 w-1.5 rounded-full bg-ember-500" aria-hidden="true" />
            Port Harcourt · Nigeria
          </div>
        </div>

        <div>
          <h3 className="mb-4 font-mono text-[0.62rem] uppercase tracking-[0.22em] !text-teal-300">Navigate</h3>
          <ul className="space-y-2.5 text-sm">
            {exploreLinks.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="transition-colors hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-mono text-[0.62rem] uppercase tracking-[0.22em] !text-teal-300">Machinery</h3>
          <ul className="space-y-2.5 text-sm">
            {MARKETPLACE_CATEGORIES.map((c) => (
              <li key={c.slug}>
                <Link to={`/products?category=${c.slug}`} className="transition-colors hover:text-white">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-mono text-[0.62rem] uppercase tracking-[0.22em] !text-teal-300">Contact</h3>
          <address className="space-y-4 text-sm not-italic">
            <p className="flex gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" aria-hidden="true" />
              <span>
                {addresses.business.lines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </span>
            </p>
            <a href={contact.phoneHref} className="flex items-center gap-3 transition-colors hover:text-white">
              <Phone className="h-4 w-4 text-teal-400" aria-hidden="true" /> {contact.phoneDisplay}
            </a>
            <a
              href={generalEnquiryLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 transition-colors hover:text-white"
            >
              <MessageCircle className="h-4 w-4 text-teal-400" aria-hidden="true" /> WhatsApp {contact.whatsappDisplay}
            </a>
            {siteConfig.publicEmail.enabled && (
              <a
                href={`mailto:${siteConfig.publicEmail.address}`}
                className="flex items-center gap-3 transition-colors hover:text-white"
              >
                <Mail className="h-4 w-4 text-teal-400" aria-hidden="true" /> {siteConfig.publicEmail.address}
              </a>
            )}
          </address>
        </div>
      </Container>

      <div className="pointer-events-none select-none overflow-hidden border-t border-white/[0.06]" aria-hidden="true">
        <p className="-mb-4 whitespace-nowrap px-2 text-center font-display text-[18vw] font-extrabold leading-none tracking-[-0.06em] text-white/[0.025]">
          HYCOTEX
        </p>
      </div>

      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-4 py-6 text-xs text-charcoal-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/privacy" className="transition-colors hover:text-white">
              Privacy policy
            </Link>
            <Link to="/terms" className="transition-colors hover:text-white">
              Terms & conditions
            </Link>
            <button
              type="button"
              onClick={(event) => openSettings(event.currentTarget)}
              className="transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:ring-offset-2 focus-visible:ring-offset-graphite-950"
            >
              Cookie settings
            </button>
            <span className="hidden h-3 w-px bg-white/15 sm:block" aria-hidden="true" />
            <span className="font-mono text-[0.6rem] uppercase tracking-[0.16em]">Engineering without limits</span>
          </div>
        </Container>
      </div>
    </footer>
  );
}

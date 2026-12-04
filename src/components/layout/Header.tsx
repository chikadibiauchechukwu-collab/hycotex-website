import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { ArrowUpRight, ClipboardList, Menu, Phone, X } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { Magnetic } from '@/components/ui/Magnetic';
import { Logo } from '@/components/brand/Logo';
import { Soundtrack } from '@/components/audio/Soundtrack';
import { useEnquiryCart } from '@/context/EnquiryCartContext';
import { siteConfig } from '@/config/site';

export const navItems = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Solutions' },
  { to: '/products', label: 'Machinery' },
  { to: '/projects', label: 'Projects' },
  { to: '/contact', label: 'Contact' },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const { scrollY } = useScroll();
  const { totalUnits, toggleCart } = useEnquiryCart();

  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 24));
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    // Never leave the mobile menu (and its body scroll lock) active after the
    // viewport grows to the desktop navigation breakpoint.
    const onResize = () => {
      if (window.innerWidth >= 1024) setOpen(false);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled || open
          ? 'border-b border-white/10 bg-graphite-950/85 shadow-[0_18px_50px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <Container className={`flex items-center justify-between gap-6 transition-all duration-500 ${scrolled ? 'h-[4.25rem]' : 'h-[5.25rem]'}`}>
        <Link to="/" aria-label={`${siteConfig.name} — home`} className="relative z-10 shrink-0">
          <Logo tone="light" />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative py-2 font-display text-[0.8rem] font-medium tracking-[0.02em] transition-colors ${
                  isActive ? 'text-white' : 'text-charcoal-300 hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-indicator"
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-teal-400"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <Soundtrack />
          <button
            type="button"
            onClick={toggleCart}
            aria-label={`Open enquiry list (${totalUnits} item${totalUnits === 1 ? '' : 's'})`}
            className="relative inline-flex h-10 items-center gap-2 rounded-sm border border-white/15 px-2.5 text-charcoal-200 transition-colors hover:border-teal-400 hover:text-white"
          >
            <ClipboardList className="h-4 w-4 text-teal-300" aria-hidden="true" />
            <span className="hidden font-mono text-[0.6rem] uppercase tracking-[0.16em] xl:inline">Enquiry</span>
            {totalUnits > 0 && (
              <span className="inline-flex min-w-[1.25rem] items-center justify-center rounded-sm bg-teal-500 px-1.5 py-0.5 font-mono text-[0.58rem] font-semibold leading-none text-white">
                {totalUnits}
              </span>
            )}
          </button>
          <Magnetic strength={8} className="hidden sm:inline-flex">
            <Button to="/quotation" size="md" className="h-10 py-0">
              Request a quote
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </Button>
          </Magnetic>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-white/20 text-white transition-colors hover:border-teal-400 lg:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </Container>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-0 top-full max-h-[calc(100svh-5.25rem)] overflow-y-auto border-t border-white/10 bg-graphite-950/97 backdrop-blur-xl lg:hidden"
          >
            <Container className="py-5">
              <nav aria-label="Mobile" className="flex flex-col">
                {navItems.map((item, i) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      `group flex items-center justify-between border-b border-white/10 py-4 font-display text-2xl font-semibold tracking-tight ${
                        isActive ? 'text-teal-300' : 'text-white'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span className="flex items-baseline gap-3">
                          <span className="font-mono text-[0.6rem] font-normal tracking-[0.2em] text-charcoal-400">
                            {String(i + 1).padStart(2, '0')}
                          </span>
                          {item.label}
                        </span>
                        <ArrowUpRight
                          className={`h-5 w-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                            isActive ? 'text-teal-400' : 'text-charcoal-400'
                          }`}
                          aria-hidden="true"
                        />
                      </>
                    )}
                  </NavLink>
                ))}
              </nav>
              <div className="flex flex-col gap-3 py-6">
                <Button to="/quotation" size="lg">
                  Request a quotation
                </Button>
                <a
                  href={siteConfig.contact.phoneHref}
                  className="flex items-center justify-center gap-2 py-2 font-display text-sm font-semibold text-white"
                >
                  <Phone className="h-4 w-4 text-teal-400" aria-hidden="true" /> {siteConfig.contact.phoneDisplay}
                </a>
                <p className="text-center font-mono text-[0.6rem] uppercase tracking-[0.22em] text-charcoal-400">
                  Port Harcourt · Rivers State · Nigeria
                </p>
              </div>
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

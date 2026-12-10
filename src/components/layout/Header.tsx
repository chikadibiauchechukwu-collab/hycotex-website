import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import { ArrowUpRight, ChevronDown, ClipboardList, Menu, Phone, X } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { Magnetic } from '@/components/ui/Magnetic';
import { Logo } from '@/components/brand/Logo';
import { Soundtrack } from '@/components/audio/Soundtrack';
import { useEnquiryCart } from '@/context/EnquiryCartContext';
import { MARKETPLACE_CATEGORIES } from '@/data/marketplace';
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
  const [machineryOpen, setMachineryOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const { scrollY } = useScroll();
  const { totalUnits, toggleCart } = useEnquiryCart();
  const reduceMotion = useReducedMotion();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 24));

  // Close drawer and collapse submenu whenever route changes
  useEffect(() => {
    setOpen(false);
    setMachineryOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) {
        setOpen(false);
        setMachineryOpen(false);
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!open) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        menuButtonRef.current?.focus();
      }
      return;
    }

    wasOpenRef.current = true;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 30);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [open]);

  const closeDrawer = () => {
    setOpen(false);
    setMachineryOpen(false);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'border-b border-white/10 bg-graphite-950/90 shadow-[0_18px_50px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <Container
        className={`flex items-center justify-between gap-2 transition-all duration-500 sm:gap-6 ${
          scrolled ? 'h-[4.25rem]' : 'h-[5.25rem]'
        }`}
      >
        <Link to="/" aria-label={`${siteConfig.name} — home`} className="relative z-10 shrink-0">
          <Logo tone="light" />
        </Link>

        {/* Desktop navigation — preserved */}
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

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <Soundtrack />
          <button
            type="button"
            onClick={toggleCart}
            aria-label={`Open enquiry list (${totalUnits} item${totalUnits === 1 ? '' : 's'})`}
            className="relative inline-flex h-11 min-w-[44px] items-center justify-center gap-2 rounded-sm border border-white/15 px-2.5 text-charcoal-200 transition-colors hover:border-teal-400 hover:text-white"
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
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Button>
          </Magnetic>
          <button
            ref={menuButtonRef}
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-white/20 bg-graphite-950/70 text-white transition-colors hover:border-teal-400 lg:hidden"
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={open}
            aria-controls="mobile-nav-drawer"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </Container>

      {/* Full-screen mobile navigation overlay rendered in a portal so page/footer/FABs cannot bleed through */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                id="mobile-nav-drawer"
                role="dialog"
                aria-modal="true"
                aria-label="Mobile navigation"
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
                transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="fixed inset-0 z-[90] flex flex-col bg-[#080B10] text-white lg:hidden"
              >
                {/* Top bar */}
                <div className="flex h-[4.5rem] shrink-0 items-center justify-between border-b border-white/10 bg-[#0A0F17] px-5">
                  <Link
                    to="/"
                    onClick={closeDrawer}
                    aria-label={`${siteConfig.name} — home`}
                    className="shrink-0"
                  >
                    <Logo tone="light" />
                  </Link>
                  <button
                    ref={closeButtonRef}
                    type="button"
                    onClick={closeDrawer}
                    aria-label="Close navigation menu"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-white/20 bg-graphite-900 text-white transition-colors hover:border-teal-400 hover:text-teal-300"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>

                {/* Scrollable navigation links */}
                <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-6">
                  <nav aria-label="Mobile" className="flex flex-col space-y-2">
                    {navItems.map((item, i) => {
                      const isMachinery = item.to === '/products';
                      const num = String(i + 1).padStart(2, '0');

                      if (!isMachinery) {
                        return (
                          <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.to === '/'}
                            onClick={closeDrawer}
                            className={({ isActive }) =>
                              `group flex min-h-[52px] items-center justify-between rounded-sm border px-4 py-3 font-display text-xl font-semibold tracking-tight transition-colors ${
                                isActive
                                  ? 'border-teal-400/50 bg-teal-500/15 text-teal-300'
                                  : 'border-white/10 bg-[#0D131D] text-white hover:border-white/25 hover:bg-graphite-900'
                              }`
                            }
                          >
                            {({ isActive }) => (
                              <>
                                <span className="flex items-baseline gap-3">
                                  <span
                                    className={`font-mono text-[0.65rem] font-normal tracking-[0.18em] ${
                                      isActive ? 'text-teal-300' : 'text-charcoal-400'
                                    }`}
                                  >
                                    {num}
                                  </span>
                                  <span>{item.label}</span>
                                </span>
                                <ArrowUpRight
                                  className={`h-5 w-5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                                    isActive ? 'text-teal-300' : 'text-charcoal-400'
                                  }`}
                                  aria-hidden="true"
                                />
                              </>
                            )}
                          </NavLink>
                        );
                      }

                      const machineryActive = pathname.startsWith('/products');

                      return (
                        <div
                          key={item.to}
                          className={`rounded-sm border transition-colors ${
                            machineryActive
                              ? 'border-teal-400/50 bg-teal-500/10'
                              : 'border-white/10 bg-[#0D131D]'
                          }`}
                        >
                          <div className="flex min-h-[52px] items-center">
                            <NavLink
                              to={item.to}
                              onClick={closeDrawer}
                              className={`flex flex-1 items-center gap-3 px-4 py-3 font-display text-xl font-semibold tracking-tight ${
                                machineryActive ? 'text-teal-300' : 'text-white'
                              }`}
                            >
                              <span
                                className={`font-mono text-[0.65rem] font-normal tracking-[0.18em] ${
                                  machineryActive ? 'text-teal-300' : 'text-charcoal-400'
                                }`}
                              >
                                {num}
                              </span>
                              <span>{item.label}</span>
                            </NavLink>
                            <button
                              type="button"
                              onClick={() => setMachineryOpen((v) => !v)}
                              aria-expanded={machineryOpen}
                              aria-controls="mobile-machinery-submenu"
                              aria-label={machineryOpen ? 'Collapse Machinery categories' : 'Expand Machinery categories'}
                              className="inline-flex h-[52px] w-14 shrink-0 items-center justify-center border-l border-white/10 text-charcoal-200 transition-colors hover:bg-white/5 hover:text-white"
                            >
                              <ChevronDown
                                className={`h-5 w-5 transition-transform duration-200 ${
                                  machineryOpen ? 'rotate-180 text-teal-300' : ''
                                }`}
                                aria-hidden="true"
                              />
                            </button>
                          </div>

                          {machineryOpen && (
                            <div
                              id="mobile-machinery-submenu"
                              className="border-t border-white/10 bg-[#070A0F] px-4 py-3"
                            >
                              <p className="mb-2 font-mono text-[0.58rem] uppercase tracking-[0.2em] text-teal-300">
                                Equipment Categories
                              </p>
                              <ul className="space-y-1">
                                <li>
                                  <Link
                                    to="/products"
                                    onClick={closeDrawer}
                                    className="flex min-h-[44px] items-center justify-between rounded-sm px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/5 hover:text-teal-300"
                                  >
                                    <span>All Machinery</span>
                                    <ArrowUpRight className="h-4 w-4 text-teal-300" aria-hidden="true" />
                                  </Link>
                                </li>
                                {MARKETPLACE_CATEGORIES.map((cat) => (
                                  <li key={cat.slug}>
                                    <Link
                                      to={`/products?category=${cat.slug}`}
                                      onClick={closeDrawer}
                                      className="flex min-h-[44px] items-center justify-between rounded-sm px-3 py-2 text-sm text-charcoal-200 transition-colors hover:bg-white/5 hover:text-white"
                                    >
                                      <span>{cat.name}</span>
                                      <ArrowUpRight className="h-3.5 w-3.5 text-charcoal-400" aria-hidden="true" />
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </nav>

                  {/* Bottom CTA & Direct Contact */}
                  <div className="mt-8 space-y-3 border-t border-white/10 pt-6">
                    <Button to="/quotation" onClick={closeDrawer} size="lg" className="w-full">
                      Request a quotation
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <a
                      href={siteConfig.contact.phoneHref}
                      className="flex min-h-[44px] items-center justify-center gap-2 rounded-sm border border-white/15 bg-[#0D131D] px-4 py-2.5 font-display text-sm font-semibold text-white transition-colors hover:border-teal-400"
                    >
                      <Phone className="h-4 w-4 text-teal-400" aria-hidden="true" />
                      {siteConfig.contact.phoneDisplay}
                    </a>
                    <p className="pt-1 text-center font-mono text-[0.6rem] uppercase tracking-[0.22em] text-charcoal-400">
                      Port Harcourt · Rivers State · Nigeria
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </header>
  );
}

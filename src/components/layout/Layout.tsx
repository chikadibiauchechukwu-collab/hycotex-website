import { lazy, Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { Header } from './Header';
import { Footer } from './Footer';
import { ScrollProgress } from '@/components/ui/ScrollProgress';
import { PageCurtain } from '@/components/ui/PageCurtain';
import { EnquiryCartDrawer } from '@/components/marketplace/EnquiryCartDrawer';
import { CookieConsent } from '@/components/cookies/CookieConsent';
import { useCookieConsent } from '@/context/CookieConsentContext';
import { generalEnquiryLink } from '@/lib/whatsapp';

const AIChatAssistant = lazy(() => import('@/components/assistant/AIChatAssistant'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    // Route changes must start at the top immediately; the CSS smooth-scroll
    // behaviour is only for in-page anchors.
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

export function Layout() {
  const { pathname } = useLocation();
  const { isBannerVisible } = useCookieConsent();
  return (
    <>
      <a
        href="#main"
        className="sr-only z-[80] rounded-sm bg-teal-500 px-4 py-2 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <PageCurtain />
      <ScrollProgress />
      <ScrollToTop />
      <CookieConsent />
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        {/* Keyed on the path so each route eases into place without fading. */}
        <motion.div
          key={pathname}
          initial={{ y: 8 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          <Outlet />
        </motion.div>
      </main>
      <Footer />
      <EnquiryCartDrawer />
      {!isBannerVisible && (
        <Suspense fallback={null}>
          <AIChatAssistant />
        </Suspense>
      )}
      {!isBannerVisible && (
        <a
          href={generalEnquiryLink}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with HYCOTEX on WhatsApp"
          className="group fixed bottom-4 right-4 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-graphite-900 text-white shadow-deep transition-all hover:-translate-y-0.5 hover:border-teal-400 hover:bg-teal-500 sm:bottom-5 sm:right-5 sm:h-14 sm:w-14"
        >
          <MessageCircle className="h-6 w-6" aria-hidden="true" />
          <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-sm bg-graphite-950 px-3 py-1.5 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-white opacity-0 shadow-lift transition-opacity group-hover:opacity-100 sm:block">
            WhatsApp us
          </span>
        </a>
      )}
    </>
  );
}

import { AnimatePresence, motion } from 'framer-motion';
import { Cookie, Settings2, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { useCookieConsent } from '@/context/CookieConsentContext';

export function CookieBanner() {
  const { isBannerVisible, isSettingsOpen, acceptAll, rejectOptional, openSettings } = useCookieConsent();

  return (
    <AnimatePresence>
      {isBannerVisible && !isSettingsOpen && (
        <motion.aside
          role="region"
          aria-label="Cookie consent"
          initial={{ opacity: 0, y: 28, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.985 }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-x-3 bottom-3 z-[80] overflow-hidden rounded-2xl border border-white/15 bg-graphite-950/95 text-white shadow-deep backdrop-blur-xl sm:inset-x-6 sm:bottom-6 sm:max-w-[35rem]"
        >
          <div
            className="h-px bg-gradient-to-r from-transparent via-amber-300/70 to-transparent"
            aria-hidden="true"
          />
          <div className="p-5 sm:p-6">
            <div className="flex items-start gap-3.5 sm:gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-teal-400/30 bg-teal-500/10 text-teal-300">
                <Cookie className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-amber-300">
                  Privacy &amp; consent
                </p>
                <h2 className="mt-1 font-display text-lg font-bold tracking-tight !text-white sm:text-xl">
                  Your cookies, your choice.
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-charcoal-300">
                  We use essential cookies and local storage to keep the site working and remember your choice.
                  Optional analytics, marketing and functional cookies stay off until you allow them.
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
              <Button onClick={acceptAll} size="sm" className="w-full sm:w-auto">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Accept all
              </Button>
              <Button onClick={rejectOptional} variant="outlineLight" size="sm" className="w-full sm:w-auto">
                Reject optional
              </Button>
              <button
                type="button"
                onClick={(event) => openSettings(event.currentTarget)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-sm px-2 py-2 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-charcoal-300 transition-colors hover:text-white sm:w-auto"
              >
                <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
                Cookie settings
              </button>
            </div>

            <p className="mt-3 text-[0.68rem] leading-relaxed text-charcoal-400">
              No optional analytics or marketing script is loaded before you choose.{' '}
              <Link
                to="/privacy"
                className="font-semibold text-teal-300 underline decoration-teal-400/40 underline-offset-2 transition-colors hover:text-white"
              >
                Privacy policy
              </Link>
              .
            </p>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

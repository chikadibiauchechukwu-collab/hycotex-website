import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { BarChart3, Check, Lock, Megaphone, Settings2, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useCookieConsent } from '@/context/CookieConsentContext';
import { COOKIE_CATEGORIES } from '@/lib/cookieConsent';
import type { CookieCategoryKey, CookiePreferences } from '@/lib/cookieConsent';

const CATEGORY_ICONS = {
  necessary: Lock,
  analytics: BarChart3,
  marketing: Megaphone,
  functional: SlidersHorizontal,
} satisfies Record<CookieCategoryKey, typeof Lock>;

function formatSavedAt(value: string | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' });
}

function ConsentSwitch({
  checked,
  disabled,
  labelledBy,
  describedBy,
  onChange,
}: {
  checked: boolean;
  disabled?: boolean;
  labelledBy: string;
  describedBy: string;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      disabled={disabled}
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border px-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:ring-offset-2 focus-visible:ring-offset-graphite-950 ${
        checked ? 'border-teal-400/70 bg-teal-500' : 'border-white/15 bg-graphite-800'
      } ${disabled ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'}`}
    >
      <span
        className={`flex h-5 w-5 items-center justify-center rounded-full bg-white text-graphite-950 shadow-sm transition-transform duration-200 ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
        aria-hidden="true"
      >
        {checked && <Check className="h-3 w-3" />}
      </span>
    </button>
  );
}

export function CookieSettingsDialog() {
  const {
    consent,
    preferences,
    policyVersion,
    isSettingsOpen,
    settingsTrigger,
    acceptAll,
    rejectOptional,
    savePreferences,
    closeSettings,
  } = useCookieConsent();

  const [draft, setDraft] = useState<CookiePreferences>(preferences);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isSettingsOpen) setDraft(preferences);
  }, [isSettingsOpen, preferences]);

  useEffect(() => {
    if (!isSettingsOpen) return;

    restoreFocusRef.current =
      settingsTrigger && settingsTrigger.isConnected
        ? settingsTrigger
        : document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
    const focusTimer = window.setTimeout(() => closeButtonRef.current?.focus(), 60);
    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = Math.max(0, window.innerWidth - document.documentElement.clientWidth);

    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) document.body.style.paddingRight = `${scrollbarWidth}px`;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeSettings();
        return;
      }
      if (event.key !== 'Tab') return;

      const dialog = dialogRef.current;
      if (!dialog) return;

      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]):not([tabindex="-1"]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null || element === document.activeElement);

      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
      if (restoreFocusRef.current?.isConnected) restoreFocusRef.current.focus();
    };
  }, [isSettingsOpen, closeSettings, settingsTrigger]);

  const toggle = (key: Exclude<CookieCategoryKey, 'necessary'>) => {
    setDraft((current) => ({ ...current, [key]: !current[key] }));
  };

  const savedAt = formatSavedAt(consent?.timestamp ?? null);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isSettingsOpen && (
        <motion.div
          key="cookie-settings"
          className="fixed inset-0 z-[90] flex items-end justify-center p-3 sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <button
            type="button"
            aria-label="Close cookie settings"
            onClick={closeSettings}
            className="absolute inset-0 cursor-default bg-black/70 backdrop-blur-sm"
          />

          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cookie-settings-title"
            aria-describedby="cookie-settings-description"
            initial={{ opacity: 0, y: 22, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.985 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-graphite-950 text-white shadow-deep"
          >
            <div className="h-px shrink-0 bg-gradient-to-r from-transparent via-amber-300/70 to-transparent" aria-hidden="true" />

            <div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-6 sm:py-5">
              <div className="flex items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-teal-400/30 bg-teal-500/10 text-teal-300">
                  <Settings2 className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-amber-300">
                    Privacy controls
                  </p>
                  <h2
                    id="cookie-settings-title"
                    className="mt-1 font-display text-xl font-bold tracking-tight !text-white"
                  >
                    Cookie settings
                  </h2>
                </div>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeSettings}
                aria-label="Close cookie settings"
                className="rounded-sm border border-white/15 p-2 text-charcoal-300 transition-colors hover:border-white/30 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:ring-offset-2 focus-visible:ring-offset-graphite-950"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              <p id="cookie-settings-description" className="text-sm leading-relaxed text-charcoal-300">
                Choose which optional categories HYCOTEX may use. Strictly necessary storage is always on. You can
                change these preferences at any time from <strong className="font-semibold text-white">Cookie settings</strong> in
                the footer.
              </p>

              <div className="mt-5 space-y-2.5">
                {COOKIE_CATEGORIES.map((category) => {
                  const Icon = CATEGORY_ICONS[category.key];
                  const enabled = category.required ? true : draft[category.key];
                  const titleId = `cookie-category-${category.key}-title`;
                  const descriptionId = `cookie-category-${category.key}-description`;

                  return (
                    <div
                      key={category.key}
                      className={`rounded-xl border p-4 transition-colors ${
                        enabled ? 'border-teal-400/25 bg-teal-500/[0.06]' : 'border-white/10 bg-white/[0.02]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-start gap-3">
                          <div
                            className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                              enabled
                                ? 'border-teal-400/30 bg-teal-500/10 text-teal-300'
                                : 'border-white/10 bg-graphite-900 text-charcoal-300'
                            }`}
                          >
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </div>

                          <div className="flex min-w-0 flex-wrap items-center gap-2">
                            <h3 id={titleId} className="font-display text-sm font-semibold !text-white">
                              {category.title}
                            </h3>
                            {category.required ? (
                              <span className="rounded-full border border-white/15 px-2 py-0.5 font-mono text-[0.52rem] uppercase tracking-[0.12em] text-charcoal-300">
                                Always on
                              </span>
                            ) : (
                              <span className="rounded-full border border-white/10 px-2 py-0.5 font-mono text-[0.52rem] uppercase tracking-[0.12em] text-charcoal-400">
                                Optional
                              </span>
                            )}
                          </div>
                        </div>

                        <ConsentSwitch
                          checked={enabled}
                          disabled={category.required}
                          labelledBy={titleId}
                          describedBy={descriptionId}
                          onChange={() => {
                            if (category.key !== 'necessary') toggle(category.key);
                          }}
                        />
                      </div>
                      <p id={descriptionId} className="mt-2.5 text-xs leading-relaxed text-charcoal-400 sm:pl-11">
                        {category.description}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 rounded-xl border border-amber-300/20 bg-amber-300/[0.06] p-4 text-xs leading-relaxed text-charcoal-300">
                <p className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
                  <span>
                    No analytics or marketing provider is connected at present. Enabling those categories records your
                    preference for future use; it does not load a third-party script today. The soundtrack never plays
                    without a deliberate click.
                  </span>
                </p>
              </div>
            </div>

            <div className="shrink-0 border-t border-white/10 bg-graphite-950/95 px-5 py-4 sm:px-6">
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
                <button
                  type="button"
                  onClick={rejectOptional}
                  className="inline-flex w-full items-center justify-center whitespace-nowrap rounded-sm px-3 py-2 font-mono text-[0.6rem] uppercase tracking-[0.14em] text-charcoal-300 transition-colors hover:text-white sm:w-auto"
                >
                  Reject optional
                </button>
                <Button onClick={acceptAll} variant="outlineLight" size="sm" className="w-full whitespace-nowrap sm:w-auto">
                  Accept all
                </Button>
                <Button onClick={() => savePreferences(draft)} size="sm" className="w-full whitespace-nowrap sm:w-auto">
                  Save preferences
                </Button>
              </div>
              <p className="mt-3 text-[0.65rem] leading-relaxed text-charcoal-400">
                Policy version <span className="font-mono text-charcoal-300">{policyVersion}</span>
                {savedAt ? ` · Last saved ${savedAt}` : ' · No preference saved yet'}
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

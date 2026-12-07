import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
  COOKIE_CONSENT_VERSION,
  DEFAULT_COOKIE_PREFERENCES,
  isCurrentConsent,
  readStoredCookieConsent,
  writeStoredCookieConsent,
} from '@/lib/cookieConsent';
import type { CookiePreferences, StoredCookieConsent } from '@/lib/cookieConsent';

interface CookieConsentContextValue {
  /** Preferences that are currently in force. Optional categories default to false. */
  preferences: CookiePreferences;
  /** The most recent stored record, even when its policy version is old. */
  consent: StoredCookieConsent | null;
  hasValidConsent: boolean;
  isBannerVisible: boolean;
  isSettingsOpen: boolean;
  /** Element that opened the panel, so focus can return to it when it closes. */
  settingsTrigger: HTMLElement | null;
  policyVersion: string;
  acceptAll: () => void;
  rejectOptional: () => void;
  savePreferences: (preferences: CookiePreferences) => void;
  openSettings: (trigger?: HTMLElement | null) => void;
  closeSettings: () => void;
}

const CookieConsentContext = createContext<CookieConsentContextValue | null>(null);

export function CookieConsentProvider({ children }: { children: ReactNode }) {
  const [consent, setConsent] = useState<StoredCookieConsent | null>(() => readStoredCookieConsent());
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsTrigger, setSettingsTrigger] = useState<HTMLElement | null>(null);

  const hasValidConsent = isCurrentConsent(consent);
  const preferences = hasValidConsent ? consent.preferences : DEFAULT_COOKIE_PREFERENCES;

  const persist = useCallback((next: CookiePreferences) => {
    const stored = writeStoredCookieConsent(next);
    setConsent(stored);
    setIsSettingsOpen(false);
  }, []);

  const acceptAll = useCallback(() => {
    persist({ necessary: true, analytics: true, marketing: true, functional: true });
  }, [persist]);

  const rejectOptional = useCallback(() => {
    persist({ necessary: true, analytics: false, marketing: false, functional: false });
  }, [persist]);

  const savePreferences = useCallback(
    (next: CookiePreferences) => {
      persist({ ...next, necessary: true });
    },
    [persist],
  );

  const openSettings = useCallback((trigger?: HTMLElement | null) => {
    const active = trigger ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    setSettingsTrigger(active);
    setIsSettingsOpen(true);
  }, []);
  const closeSettings = useCallback(() => setIsSettingsOpen(false), []);

  const value = useMemo<CookieConsentContextValue>(
    () => ({
      preferences,
      consent,
      hasValidConsent,
      isBannerVisible: !hasValidConsent,
      isSettingsOpen,
      settingsTrigger,
      policyVersion: COOKIE_CONSENT_VERSION,
      acceptAll,
      rejectOptional,
      savePreferences,
      openSettings,
      closeSettings,
    }),
    [
      preferences,
      consent,
      hasValidConsent,
      isSettingsOpen,
      settingsTrigger,
      acceptAll,
      rejectOptional,
      savePreferences,
      openSettings,
      closeSettings,
    ],
  );

  return <CookieConsentContext.Provider value={value}>{children}</CookieConsentContext.Provider>;
}

export function useCookieConsent(): CookieConsentContextValue {
  const ctx = useContext(CookieConsentContext);
  if (!ctx) {
    throw new Error('useCookieConsent must be used inside CookieConsentProvider');
  }
  return ctx;
}

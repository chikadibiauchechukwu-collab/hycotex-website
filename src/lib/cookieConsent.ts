/**
 * Cookie and local-storage consent model.
 *
 * No optional analytics or marketing script is currently loaded by the site.
 * These helpers only record the visitor's choice so future integrations can
 * check it before initialising. The choice itself is stored in local storage.
 */

export const COOKIE_CONSENT_VERSION = '2026-12-07.1';
export const COOKIE_CONSENT_STORAGE_KEY = 'hycotex:cookie-consent:v1';

export type CookieCategoryKey = 'necessary' | 'analytics' | 'marketing' | 'functional';

export interface CookiePreferences {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  functional: boolean;
}

export interface StoredCookieConsent {
  version: string;
  timestamp: string;
  preferences: CookiePreferences;
}

export const DEFAULT_COOKIE_PREFERENCES: CookiePreferences = {
  necessary: true,
  analytics: false,
  marketing: false,
  functional: false,
};

export const COOKIE_CATEGORIES: Array<{
  key: CookieCategoryKey;
  title: string;
  description: string;
  required: boolean;
}> = [
  {
    key: 'necessary',
    title: 'Strictly necessary',
    description:
      'Required for the site to work safely: security, navigation, enquiry submission, the equipment cart and remembering your cookie choice. These cannot be switched off.',
    required: true,
  },
  {
    key: 'analytics',
    title: 'Analytics',
    description:
      'Would help us understand which pages and equipment are useful. No analytics provider is connected at present, so no analytics script is loaded even when this is enabled.',
    required: false,
  },
  {
    key: 'marketing',
    title: 'Marketing',
    description:
      'Would be used to measure campaigns or show relevant advertising. No advertising or marketing provider is connected at present, so no marketing script is loaded.',
    required: false,
  },
  {
    key: 'functional',
    title: 'Functional',
    description:
      'Remembers optional conveniences such as your soundtrack volume. The soundtrack never plays without a deliberate click.',
    required: false,
  },
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function normalisePreferences(value: unknown): CookiePreferences {
  if (!isRecord(value)) return { ...DEFAULT_COOKIE_PREFERENCES };

  return {
    necessary: true,
    analytics: value.analytics === true,
    marketing: value.marketing === true,
    functional: value.functional === true,
  };
}

/** Read a stored choice from the browser, returning null when unavailable or malformed. */
export function readStoredCookieConsent(): StoredCookieConsent | null {
  if (typeof window === 'undefined') return null;

  try {
    const raw = window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as unknown;
    if (!isRecord(parsed)) return null;
    if (typeof parsed.version !== 'string' || typeof parsed.timestamp !== 'string') return null;

    return {
      version: parsed.version,
      timestamp: parsed.timestamp,
      preferences: normalisePreferences(parsed.preferences),
    };
  } catch {
    return null;
  }
}

/** Persist the visitor's choice. Returns the stored record, or null if storage is unavailable. */
export function writeStoredCookieConsent(preferences: CookiePreferences): StoredCookieConsent | null {
  const record: StoredCookieConsent = {
    version: COOKIE_CONSENT_VERSION,
    timestamp: new Date().toISOString(),
    preferences: normalisePreferences(preferences),
  };

  if (typeof window === 'undefined') return record;

  try {
    window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Storage can be unavailable in private browsing or when the quota is full.
    // The in-memory state still applies for this visit.
  }

  return record;
}

/** True when the stored choice matches the current policy version. */
export function isCurrentConsent(consent: StoredCookieConsent | null): consent is StoredCookieConsent {
  return consent?.version === COOKIE_CONSENT_VERSION;
}

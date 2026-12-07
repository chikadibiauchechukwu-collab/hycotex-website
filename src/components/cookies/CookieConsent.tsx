import { CookieBanner } from './CookieBanner';
import { CookieSettingsDialog } from './CookieSettingsDialog';

/** Public-site cookie banner and preferences dialog. */
export function CookieConsent() {
  return (
    <>
      <CookieBanner />
      <CookieSettingsDialog />
    </>
  );
}

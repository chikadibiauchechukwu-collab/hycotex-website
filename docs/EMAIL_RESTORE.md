# Restoring email contact later

HYCOTEX has no confirmed, monitored public mailbox and no working email
delivery provider. Public email addresses and `mailto:` buttons are therefore
hidden, and enquiries are saved directly to Supabase instead.

The customer email field in the enquiry and quotation forms is **not** removed.
Customer addresses are still validated and saved with the enquiry so staff can
follow up from the admin dashboard.

## 1. Restore the public email links

1. Confirm the mailbox is real, monitored and able to receive replies.
2. Set `VITE_COMPANY_EMAIL` (and optionally `VITE_OWNER_EMAIL`) in the build
   environment.
3. Set `VITE_PUBLIC_EMAIL_ENABLED=true`.
4. Rebuild and redeploy.

That is the only code switch. With the flag on, the email link reappears in the
footer, contact page, owner profile and privacy-policy contact text. With it
off, no email address or `mailto:` link is rendered on the public site.

`VITE_PUBLIC_EMAIL_ENABLED` is read in `src/config/site.ts` as
`siteConfig.publicEmail`.

## 2. Restore automatic notification email (optional, separate)

Automatic notification email is a server-side feature and was removed together
with `/api/enquiry`. The previous implementation is preserved in Git history
(commit `ae10451^`, the commit before "Submit enquiries in-site without email").

To bring it back:

1. Recover the serverless handler:

   ```powershell
   git show ae10451^:api/enquiry.ts > api/enquiry.ts
   ```

2. Configure a verified provider (Resend or Brevo) and these server-side
   variables in Vercel — never as `VITE_` variables:

   ```text
   SUPABASE_URL
   SUPABASE_SERVICE_ROLE_KEY
   ENQUIRY_TO_EMAIL
   ENQUIRY_FROM_EMAIL
   RESEND_API_KEY        # or BREVO_API_KEY
   ```

3. Reconnect the browser flow in `src/services/enquirySubmission.ts` so it
   posts to `/api/enquiry` first and falls back to the direct Supabase RPC.
4. Add the notification-status display and admin badge where required.
5. Test with a real send before enabling it in production.

Do not enable this until a sender/domain is verified. The site must never claim
an email was sent when no provider is configured.

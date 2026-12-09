# HYCOTEX Go-Live Checklist

The website is built around an **in-site enquiry system**: a visitor submits a
form, the enquiry is saved directly to Supabase, and the confirmation screen
shows a reference. No email is sent, no email client is opened, and no email
notification provider is required. An optional automatic WhatsApp alert
(WhatsApp Business Cloud API, or CallMeBot into your normal WhatsApp) can also
notify the team; see `docs/VERCEL_DEPLOYMENT.md`.

> **Status (2026-12-09):** migrations 006 and 007 are applied to project
> `kiqhzjdvasaehwymzdmz` (`hycotex-business`) and verified. Migration 007
> provides the stored reference, WhatsApp follow-up tracking and database-level
> duplicate/rate limiting. Notification columns from migration 006 remain in
> the database but are no longer used by the site.

---

## 0. How enquiries work now

- `/contact`, `/quotation`, `/enquiry` and `/advisor` all use the same save path.
- The browser calls the restricted `submit_public_enquiry` RPC with the
  publishable Supabase key.
- The customer sees a `HYC-ENQ-...` reference with a copy button.
- The team sees the enquiry in `/admin/enquiries`.
- WhatsApp then opens automatically with the enquiry and reference ready to
  send. Nothing is sent until the customer presses Send in WhatsApp.
- Optionally, if `WHATSAPP_CLOUD_TOKEN` + `WHATSAPP_PHONE_NUMBER_ID`
  (Meta) **or** `CALLMEBOT_API_KEY` (CallMeBot into your normal WhatsApp) are
  configured, `api/whatsapp-notify` also sends the team a WhatsApp alert; the
  customer sees it claimed only when the provider returns success.
- No service-role key or email provider is needed. No serverless enquiry
  function is required; only the optional `api/whatsapp-notify` exists.

## 1. Confirm the browser environment

In Vercel → Project → Settings → Environment Variables, set:

```text
VITE_SUPABASE_URL=https://kiqhzjdvasaehwymzdmz.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<publishable/anon key>
```

`VITE_SUPABASE_ANON_KEY` is accepted as a fallback. Never put a service-role
key in a `VITE_*` variable.

Locally, `npm run check:env` should report the browser save path as configured.

**Done when:** both required values are present in Production.

## 2. Deploy and confirm the build

1. Push the release commit to the branch connected to Vercel.
2. Confirm the build completes with `npm run build`.
3. Deploy.
4. Set `VITE_SITE_URL` to the final domain and redeploy once the domain is
   confirmed, so `sitemap.xml` and the sitemap-aware `robots.txt` are written.

**Done when:** the production URL loads, and a deep link such as
`/products/centrifugal-pumps` does not 404 at the server.

## 3. Submit one real test enquiry

From the live site, submit an enquiry with clearly test-labelled details.

**Done when:**

- the success screen shows a `HYC-ENQ-...` reference;
- the row appears in Supabase `enquiries` and `enquiry_items`;
- WhatsApp opens with the enquiry and reference ready to send;
- `/admin/enquiries` shows the enquiry with its reference;
- no email window or mailto link appears anywhere in the flow.

Delete the test row from the admin dashboard afterwards.

## 4. Confirm admin access

1. Sign in at `/admin/login` with a staff account.
2. Confirm the overview and enquiries pages load.
3. Confirm WhatsApp follow-up can be recorded on an enquiry.

**Done when:** the staff account can see enquiries and update their status.

## 5. Confirm the public contact channels

Telephone and WhatsApp are the verified public channels:

- Telephone: `0803 338 7738`
- WhatsApp: `+234 803 338 7738`

The company email remains an internal record only. It is not displayed and no
`mailto:` link is offered anywhere on the public site.

**Done when:** the phone and WhatsApp links work on a real phone, and no email
address is visible on any public page.

## 6. Owner transfer (only after confirming the father's login)

The script is `supabase/manual/owner_transfer.sql`. It is **not** run
automatically.

1. Open Supabase → SQL Editor.
2. Run the **PRE-FLIGHT** query at the bottom of the file.
3. Confirm **both** rows exist, both `email_confirmed_at` are non-null, and both
   have a `profiles` row:

   | email | role | confirmed |
   |---|---|---|
   | `chikadibiauchechukwu@gmail.com` | owner (current) | yes |
   | `hycotexnigerialimited2017@gmail.com` | ? | yes |

4. **Decision:** is `hycotexnigerialimited2017@gmail.com` genuinely your
   father's **own** login, and has he signed in at least once
   (`last_sign_in_at` not null)? If you are not sure, stop — roles stay as they
   are.

5. If yes, run the `DO` block. It:
   - promotes the father to `owner` **first**;
   - demotes your account to `admin` (administrative access retained);
   - aborts and rolls back on any missing/unconfirmed account or if the system
     would be left without exactly one active owner;
   - never deletes an auth user or changes a password.

**Done when:** the post-check shows exactly one active owner (the father) and
your account as active `admin`.

## 7. What is already done in code

| Area | File |
|---|---|
| In-site save path | `src/services/enquirySubmission.ts` |
| Shared form and confirmation | `src/components/forms/EnquiryForm.tsx`, `EnquiryReference.tsx` |
| Catalogue enquiry page | `src/pages/Enquiry.tsx` |
| Equipment advisor quotation | `src/pages/EquipmentAdvisor.tsx` |
| Public contact channels | `src/config/site.ts`, `Contact.tsx`, `Footer.tsx` |
| Admin enquiry view | `src/pages/admin/AdminEnquiries.tsx` |
| Database hardening | `supabase/migrations/007_enquiry_reference_whatsapp_and_abuse_guard.sql` |
| Manual owner transfer | `supabase/manual/owner_transfer.sql` |
| Env check | `scripts/check-env.mjs` |

**Verified here:** `npm run typecheck`, `npm run build`, offline validation of
the in-site save contract, and the confirmation/reference UI. Live Supabase
submission should still be run once from production as described in step 3.

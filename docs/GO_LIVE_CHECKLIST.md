# HYCOTEX Go-Live Checklist

Everything the code can do is already implemented. The steps below need account
access, credentials, or a decision that only the account owner can make.

Do them in order. Each step says what "done" looks like.

> **Status (2026-12-05):** migrations 006 and 007 are applied to project
> `kiqhzjdvasaehwymzdmz` (`hycotex-business`) and verified. The six columns,
> generated reference, indexes, guard trigger, hardened RPC, RLS, live dedupe,
> validation and rate-limit checks all passed. The verification test rows were
> removed. A pre-migration export is stored outside the project at
> `C:\Users\pc\Downloads\hycotex-backups\pre_006_007`.

---

## 0. Zero-budget mode

The system works **without any email provider**. The browser saves each enquiry
through the restricted `submit_public_enquiry` RPC using the publishable
Supabase key. WhatsApp then opens with the saved reference. Email notification
stays disabled and is reported honestly as “Email not configured”.

Migration 006 and 007 are recommended but not required for saving. Migration
007 adds the stored reference, WhatsApp follow-up tracking, and database-level
duplicate/rate limiting.

## 1. Apply database migrations 006 and 007

**Why 006:** adds `notification_status`, `notification_error`,
`notification_attempted_at`, `notification_sent_at` to `enquiries`, plus the
role-change guard.

**Why 007:** adds `reference`, `whatsapp_follow_up`, and hardens the public RPC
with validation, duplicate retry handling, and per-email/phone rate limits.

**Option A — Supabase SQL Editor (no install):**

1. Open Supabase → your project → SQL Editor.
2. Run `supabase/migrations/006_enquiry_notifications_and_role_guard.sql`.
3. Run `supabase/migrations/007_enquiry_reference_whatsapp_and_abuse_guard.sql`.
4. Both are idempotent (safe to re-run).

**Option B — command line (needs `psql`):**

```powershell
$env:DATABASE_URL="postgres://...your connection string..."
npm run db:migrate
```

**Done when:** both scripts finish without error. Confirm with:

```sql
select column_name
from information_schema.columns
where table_schema = 'public' and table_name = 'enquiries'
  and (column_name like 'notification%' or column_name in ('reference', 'whatsapp_follow_up'));
```

Expected: six rows.

### Remove verification test rows

The live verification run created clearly-labelled test enquiries. After
migration 007, delete them in the SQL Editor (items cascade automatically):

```sql
delete from public.enquiries
where email in ('bad', 'system-test@example.com')
   or email like 'system-test-%@example.com'
   or full_name like 'HYCOTEX Automated%'
   or full_name = 'HYCOTEX System Test (safe to delete)';
```

Expected: only real customer enquiries remain.

---

## 2. Get the Supabase service-role key (optional)

Only needed for the server-side atomic save and email notification. Without it,
the browser saves through the restricted public RPC.

1. Supabase → Project Settings → API.
2. Copy the **service_role** secret (not the publishable/anon key).
3. Use it only in server environment variables. Never put it in `.env` as
   `VITE_*` and never commit it.

---

## 3. Create and verify an email provider (optional)

Skip this entirely for zero-budget operation. Choose **one** only if automatic
email notification is wanted later:

### Resend (preferred)
1. Create an account at resend.com.
2. Add a domain and complete the DNS verification.
3. Create an API key.
4. Set `ENQUIRY_FROM_EMAIL` to an address on that verified domain, e.g.
   `HYCOTEX Website <enquiries@your-verified-domain.com>`.

### Brevo
1. Create an account at brevo.com.
2. Verify the sender email (e.g. `hycotexnigerialimited2017@gmail.com`).
3. Create an API key.
4. Set `ENQUIRY_FROM_EMAIL="HYCOTEX Website <hycotexnigerialimited2017@gmail.com>"`.

> Gmail cannot be the authenticated sender without SMTP/app-password setup.
> The code does not fake a sender.

**Done when:** the provider shows the sender/domain as verified.

---

## 4. Set server environment variables and redeploy (optional)

In Vercel → Project → Settings → Environment Variables (Production, and
Preview if you test there). **No `VITE_` prefix** on any of these. Skip this
step for zero-budget mode; the existing publishable key is enough to save
enquiries.

```text
SUPABASE_URL=https://kiqhzjdvasaehwymzdmz.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<service role secret>
ENQUIRY_TO_EMAIL=hycotexnigerialimited2017@gmail.com
ENQUIRY_FROM_EMAIL="HYCOTEX Website <verified sender>"
RESEND_API_KEY=<key>        # or BREVO_API_KEY=<key>
```

Then **redeploy** so the functions pick them up.

**Done when:** `npm run check:env` (with the same variables in `.env` locally)
reports all variables as OK.

> If the site is hosted somewhere that does not run `api/`, the endpoint will
> not exist. The app will still save enquiries to Supabase and will honestly
> report email as "not configured".

---

## 5. Run one real delivery test

With the variables set locally in `.env` (or `.env.local`):

```powershell
npm run test:enquiry -- --live
```

This stores one enquiry named **"HYCOTEX Automated Delivery Test"** and sends
one notification email.

**Done when:**

- the command prints `saved: true` and an enquiry id;
- `emailStatus` is `sent`;
- the email arrives at `hycotexnigerialimited2017@gmail.com`;
- Admin → Enquiries shows the row with the **Email sent** badge.

If `emailStatus` is `failed`, the admin row shows the provider error. Fix the
sender/key and repeat. If it is `not_configured`, step 4 is incomplete.

Delete the test row in Admin (or via SQL) afterwards if you wish.

---

## 6. Confirm the business email

Confirm that `hycotexnigerialimited2017@gmail.com` is monitored and is the
address you want on the website. It is used for:

- the "email us" links on Contact, Quotation, Footer and owner profile;
- the `Reply-To`-bearing notification recipient (`ENQUIRY_TO_EMAIL`);
- the default fallback in `src/config/site.ts`.

Override with `VITE_COMPANY_EMAIL` / `VITE_OWNER_EMAIL` if it ever changes.

---

## 7. Owner transfer (only after confirming the father's login)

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

---

## 8. What was already done in code

| Area | File |
|---|---|
| Serverless enquiry + optional email | `api/enquiry.ts` |
| Notification columns + role guard | `supabase/migrations/006_enquiry_notifications_and_role_guard.sql` |
| Reference, WhatsApp follow-up, RPC hardening | `supabase/migrations/007_enquiry_reference_whatsapp_and_abuse_guard.sql` |
| Manual owner transfer | `supabase/manual/owner_transfer.sql` |
| Client submission + fallback | `src/services/enquirySubmission.ts`, `src/lib/enquiry.ts` |
| Reference + WhatsApp message helpers | `src/lib/enquiryMessage.ts`, `src/lib/whatsapp.ts` |
| Forms and success/error states | `src/components/forms/EnquiryForm.tsx`, `src/pages/Enquiry.tsx`, `src/pages/EquipmentAdvisor.tsx` |
| Admin reference, date, follow-up | `src/pages/admin/AdminEnquiries.tsx` |
| Business email consistency | `src/config/site.ts`, `.env.example` |
| Honest privacy/quotation copy | `src/pages/Privacy.tsx`, `src/pages/Quotation.tsx` |
| Env check / test / migrate helpers | `scripts/check-env.mjs`, `scripts/test-enquiry.mjs`, `scripts/apply-migration.mjs` |

**Verified here:** `npm run typecheck`, `npm run build`, offline enquiry tests
(method/validation/Reply-To/provider-error), and that no server secret appears
in the production bundle. Live Supabase and email delivery were **not** run,
because no credentials exist in this environment.

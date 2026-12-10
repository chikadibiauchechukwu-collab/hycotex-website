# HYCOTEX V4 — Phase 4 QA Report

**Date:** 10 December 2026
**Scope:** Public customer journey, admin operations, security/RLS, responsiveness, and build readiness for production.
**Environment:** Windows 11 / PowerShell, Node 22, Chromium (CDP device emulation), Vite 6.4.6.
**Live Supabase project:** `https://kiqhzjdvasaehwymzdmz.supabase.co`
**Build state:** working tree has uncommitted changes (repository has no commits for them); this report describes the current files.

---

## 1. Verdict

| Area | Result |
| --- | --- |
| Build, type safety, route rendering | **PASS** |
| Customer enquiry journey (UI + client logic) | **PASS** |
| Admin pages (UI, role gating, CRUD payloads) | **PASS (UI-level, mocked transport)** |
| Responsiveness (public + admin) | **PASS** |
| Public/anonymous security checks | **PASS** for what can be tested anonymously |
| **Production launch** | **NOT READY — blocked** |

**Blocking issues (must be resolved before deploy):**

1. **Migration 008 has not been applied to the live database.** Until it is, `authenticated` staff may have no table privileges (the live project already returns `42501 permission denied` to `anon` on every non-catalogue table), and the role-scoped policies/additive grants do not exist. This can leave the Admin Control Centre unusable and leaves write access unscoped.
2. **No live authenticated verification.** There are no staff credentials, service-role key, DB password, `psql`, or linked Supabase CLI in this environment, so real login, real inserts, per-role RLS, and cleanup could not be exercised.
3. **No real end-to-end enquiry was written to the live database.** All successful-path tests mocked the RPC response to avoid creating rows that cannot be deleted with the anon key.

No live business rows were created during QA (only deliberately invalid RPC inputs, which were rejected before insert).

---

## 2. Automated checks

| Check | Command | Result |
| --- | --- | --- |
| TypeScript | `npm run typecheck` | **PASS** — no errors |
| Production build | `npm run build` | **PASS** — 2,691 modules; `dist` ≈ 28.9 MB; main JS 639 kB, CSS 72.4 kB |
| SSR route smoke | `node scripts/ssr-smoke.mjs` | **PASS** — 24/24 routes rendered (home, catalogue, category filters, 8 product slugs, invalid slug, services, projects, quotation, advisor, research, contact, legal, 404) |
| Environment check | `npm run check:env` | **PASS** — `VITE_SUPABASE_URL` + publishable key present; WhatsApp server alerts **off** (optional); `VITE_SITE_URL` **unset** (sitemap skipped) |
| Console/runtime audit | CDP on `/`, `/products`, `/enquiry`, `/contact`, `/advisor`, `/track-order`, `/admin/login` | **PASS** — zero uncaught exceptions and zero `console.error` entries |

`VITE_SITE_URL` being unset means `postbuild` skips `sitemap.xml` generation. Set it in production to ship a sitemap.

---

## 3. Customer journey

### 3.1 Browse and select equipment — PASS

- Home, `/products`, category filters, product detail, services, projects, about, legal pages render with live catalogue data.
- Invalid product slug renders the not-found state (verified in SSR smoke).
- Product detail quantity selector + **Add to Enquiry** works; the item persists in `hycotex_enquiry_cart_v1` and survives navigation.
- Verified cart payload: product id/slug/name/category/image, `quantity`, `pricingStatus` (`quotation`), `sourceType`.
- Header shows `Enquiry{n}` / `List (n)`; the enquiry page lists the selected equipment with quantity and remove/clear controls.

### 3.2 Saving enquiries (contact, quotation, product enquiry) — PASS (client + mocked save)

All three public entry points use `EnquiryForm` (`/contact`, `/quotation`, `/enquiry`).

Flow now enforced: **validate → save to Supabase → show reference → open WhatsApp**.

| Scenario | Observed result |
| --- | --- |
| Missing email | Blocked with “Please enter your email address.”; **0** RPC calls; no success panel |
| Missing delivery location | Blocked with inline error; no RPC |
| Save rejected (simulated `P0001`) | Error banner shows provider message + “details have not been submitted”; no reference; no success panel; WhatsApp popup closed; **fallback WhatsApp link contains all entered details** |
| Save succeeds (mocked UUID) | Exactly **1** call to `POST /rest/v1/rpc/submit_public_enquiry`; reference `HYC-ENQ-xxxxxxxx` shown; WhatsApp opened with name, phone, email, delivery location, item(s), quantity, message and reference |
| Cart → enquiry submit | Verified the WhatsApp text includes `1. Centrifugal pumps (Centrifugal Pumps) × 4` (quantity from the cart) and the reference |

Reference format is `HYC-ENQ-<first 8 hex of the enquiry UUID>`, consistent between the form and admin list.

### 3.3 WhatsApp independence — PASS

- WhatsApp opens only after a successful save; the message is pre-filled but not sent until the customer taps Send.
- If the save fails, the form still exposes a working `wa.me` link with the same details, so the lead is not lost.
- If the server-side team alert is not configured or fails, the success panel says the saved enquiry is safe and offers copy/send buttons (`notifyStatus` surfaced).

**Not tested:** actual delivery through Meta Cloud API / CallMeBot (no server runtime or keys here). `check:env` reports both providers off, which is an accepted zero-budget configuration.

### 3.4 Quotation page — PASS (shared component)

`/quotation` renders the same enquiry form with preset interest; all validation/save/WhatsApp behaviour is identical to the tested contact form. A separate submission was not repeated.

### 3.5 Order tracking — PASS with limitation

`/track-order` renders and calls `track_public_order`; a bogus order number/email pair returns `null` (verified live earlier) and the page shows the not-found state.
**Limitation:** there is no public checkout/order-placement UI. `create_public_order` exists but is not called anywhere in the client, so real customer orders cannot originate from the website. Admin order management is therefore only reachable for orders created manually or via API.

### 3.6 AI advisor / research — PARTIAL

Pages render and degrade without console errors. `VITE_AI_ENDPOINT` is not configured, so live advisor answers and research results were not validated.

---

## 4. Admin Control Centre

Live login was impossible; the following was verified by driving the built app with a mocked Supabase session/profile and mocked REST transport, plus static review. This proves UI logic and request payloads, **not** live RLS/grants.

### 4.1 Access control — PASS (client side)

| Request | Anonymous result |
| --- | --- |
| `/admin`, `/admin/enquiries`, `/admin/inventory`, `/admin/settings` | Redirected to `/admin/login`; no admin nav rendered |

Role matrix (profile mock; nav + direct URL):

| Role | Visible nav | `/admin` | `/admin/enquiries` | `/admin/inventory` | `/admin/settings` |
| --- | --- | --- | --- | --- | --- |
| owner | all 11 items | allowed | allowed | allowed | allowed |
| admin | all 11 items | allowed | allowed | allowed | allowed |
| sales | Overview, Enquiries, Quotations, Orders, Customers | allowed | allowed | **Access restricted** | **Access restricted** |
| inventory | Overview, Products, Inventory, Suppliers | allowed | **Access restricted** | allowed | **Access restricted** |
| unknown (`viewer`) | none | login | login | login | login |

Client gating is defence-in-depth only; the database must enforce the same rules (migration 008).

### 4.2 Page rendering — PASS

All 11 admin pages render with mocked data and **no console errors**: Overview, Products, Inventory, Enquiries, Quotations, Orders, Customers, Suppliers, Services, Reports, Settings.
Empty states are clear and correctly worded. Reports shows “—” for rates when there is no data instead of dividing by zero.

### 4.3 Enquiry operations — PASS (payload level)

With one mocked enquiry (`HYC-ENQ-AAAA1111`, 2 × centrifugal pumps):

| Action | Request captured |
| --- | --- |
| Status → Converted | `PATCH /rest/v1/enquiries?id=eq.… {"status":"Converted"}`; filter counter became `CONVERTED: 1` |
| WhatsApp follow-up → Customer replied | `PATCH … {"whatsapp_follow_up":"Customer replied"}` |
| Assign → sales profile | `PATCH … {"assigned_to":"6666…"}` |
| Delete (owner) | `DELETE /rest/v1/enquiries?id=eq.…`; card removed and empty state shown |
| Message customer | `wa.me/234…` link generated from the phone number with the reference in the text |

Deletion is only rendered for `owner`/`admin`; enquiry items, reference, source label and notification state are displayed.

### 4.4 Product management — PASS (payload level)

- Create: `POST /rest/v1/products` with `name`, `sku`, generated slug (`qa-pump-new-…`), `category_id`, `selling_price_ngn: 150000`, `image_url`, `is_active: true`.
- Archive/restore: `PATCH /rest/v1/products {"is_active":false}` and row state updates.
- Image upload path exists (`uploadProductImage`); not exercised against live storage.

### 4.5 Inventory / stock — PASS (payload level)

- Stock movement: `POST /rest/v1/stock_movements` with `movement_type:"IN"`, `quantity_delta:5`, reason and reference.
- Follow-up upsert: `POST /rest/v1/inventory` with `available_quantity: 8` (existing 3 + 5), `availability_status:"IN_STOCK"`, timestamp.
- OUT movements clamp at zero and switch status to `SOURCING_REQUIRED` (code review).
- No stock movement is written if the movement insert fails; the inventory row is not updated (correct ordering).

### 4.6 Quotations — PASS (payload level)

Create flow writes the header then the line item:

- `POST /rest/v1/quotations` → `total_amount_ngn: 207000` for 2 × ₦100,000 + ₦5,000 delivery + ₦2,000 installation, `validity_days: 14`, `status: "Draft"`.
- `POST /rest/v1/quotation_items` → `quotation_id`, `product_name`, `quantity: 2`, `unit_price_ngn: 100000`.
- If the header succeeds but the line item fails, the UI now reports “quotation created, but its line item failed”, reloads, and does not claim success.
- Status changes are persisted with error surfacing.
- “Export PDF” uses browser print (`window.print()`), which is acceptable but not a generated PDF.

### 4.7 Customers — PASS (payload level)

- Create: `POST /rest/v1/customers` with name, company, email, phone and category.
- Notes save, communication logging and AI draft fetch are wrapped with error handling; not exercised against live rows.

### 4.8 Orders — REVIEWED / LIMITED

Page loads and renders the empty state; status/payment handlers were reviewed and now surface errors. There is no live order data and no public order-creation path, so fulfilment/payment transitions could not be exercised.

### 4.9 Settings / staff — REVIEWED

Owner-only role and activation changes are enforced in the UI; migration 006 adds a database trigger guard and 003 restricts profile updates to the owner. The manual owner-transfer script remains intentionally unapplied and requires human confirmation.

### 4.10 Suppliers — PLACEHOLDER

`AdminSuppliers` only shows an empty-state message; there is no CRUD. This is pre-existing and not a regression, but it is not a functioning supplier module. Its empty-state copy previously implied Supabase was not connected; that wording was corrected during QA.

---

## 5. Security

### 5.1 Verified against the live project (anonymous key)

| Test | Result |
| --- | --- |
| `GET /rest/v1/products`, `/categories` | **200** (public catalogue) |
| `GET /rest/v1/enquiries`, `/customers`, `/orders`, `/quotations`, `/profiles`, … | **401 `42501 permission denied`** |
| `DELETE /rest/v1/enquiries` as anon | **401 `42501`** — rejected |
| `PATCH /rest/v1/profiles` as anon (role escalation) | **401 `42501`** — rejected |
| `POST rpc/submit_public_enquiry` with invalid email | **400** “A valid email is required.” — no insert |
| `POST rpc/submit_public_enquiry` with short name | **400** “A valid name is required.” — no insert |
| `rpc/track_public_order` with bogus pair | `null` |

### 5.2 Client bundle / secrets — PASS

- No `service_role`, `sb_secret_`, `SERPER_API_KEY`, `CALLMEBOT_API_KEY`, SMTP or WhatsApp Cloud tokens in `src/` or the production bundle.
- The only `sb_secret`/`CALLMEBOT` strings in `dist` are Supabase library comments, not credentials.
- `.env` is git-ignored; only `VITE_*` publishable values are shipped (by design).

### 5.3 Authentication/session — FIXED / PARTIAL

- Removed a potential Supabase auth-lock deadlock: profile lookup inside `onAuthStateChange` is deferred with `setTimeout`.
- Unknown/unrecognised roles are rejected (no silent default to `sales`), and inactive staff are denied.
- Session expiry, refresh, and concurrent-tab behaviour were not exercised.

### 5.4 Database enforcement — PENDING (critical)

`supabase/migrations/008_role_based_access_and_grants.sql` adds:

- explicit `authenticated` table grants and anon read-only catalogue grants;
- scoped RLS: operations roles own catalogue/inventory/suppliers; commercial roles own customers/enquiries/quotes/orders/payments; owner/admin unrestricted;
- read-only cross-visibility for active staff on customers/enquiries/quotations/orders;
- hardened `is_hycotex_staff()` and new `has_hycotex_role()` (`security definer`, `search_path=''`).

It has **not** been applied. Without it, staff `SELECT`s can fail with `42501`, and role separation is not enforced in the database.

---

## 6. Responsiveness

Automated overflow scan (document `scrollWidth` vs viewport, plus offender inspection) and screenshots across **18 public routes** (home, products, category filter, product detail, shop, services, projects, quotation, enquiry, contact, advisor, research, track order, about, privacy, terms, 404, admin login) at three widths — **54 checks, zero horizontal overflow**:

| Viewport | Result |
| --- | --- |
| 390 × 844 (mobile) | **No overflow** on any public route |
| 768 × 1024 (tablet) | **No overflow** |
| 1366 × 900 (desktop) | **No overflow** |
| 390 / 768 (admin) | overview, enquiries, quotations, products, inventory, customers, settings — **no overflow**; mobile menu button present on all |

- Root cause fixed: grid items had implicit `min-width:auto`, forcing 436 px cards inside a 390 px viewport. Added `.grid > * { min-width: 0 }` in `src/index.css`.
- Admin sidebar becomes an overlay drawer below `lg`; header search/date/role chip hide appropriately.
- Admin tables use horizontal scroll containers where needed; mobile card views exist for quotations and enquiries.

**Not tested:** real iOS Safari/Android Chrome hardware (emulation only), landscape phones, 320 px width, 200 % zoom, and long translated content.

---

## 7. Defects found and fixed during this QA pass

| # | Severity | Defect | Fix |
| --- | --- | --- | --- |
| 1 | **Critical** | Enquiries opened WhatsApp without proving the enquiry was saved; missing email/location could still reach WhatsApp; save errors were swallowed | Save-first flow in `EnquiryForm`/`Enquiry`; mandatory email + delivery location; explicit error banner; reference only after save; fallback WhatsApp link with the same details; `notifyStatus` shown |
| 2 | High | Supabase auth callback could deadlock while refreshing the session; unknown roles defaulted to `sales` | Deferred profile lookup; strict role allow-list; inactive/unknown roles denied |
| 3 | High | No role separation in admin UI | Role-filtered nav + “Access restricted” panel in `AdminLayout` |
| 4 | High | Staff tables had no explicit grants; RLS granted every staff member full write access | New migration 008: role-scoped policies + grants (**must be applied**) |
| 5 | High | Enquiries could not be assigned; only implicit delete | Assignee select, owner/admin delete, follow-up tracking wired to 007 |
| 6 | Medium | Public pages overflowed horizontally at 390 px | Global `.grid > * { min-width: 0 }` |
| 7 | Medium | Admin mutations failed silently (products, customers, orders, quotations, settings) | Error banners + error propagation; optimistic updates only after success |
| 8 | Medium | Quotation could be half-created with no warning if the line item failed | Explicit partial-failure message + reload |

---

## 8. Remaining issues and decisions

### P0 — must fix before production

1. **Apply migrations in order** in Supabase → SQL Editor. If 006/007 are not yet applied, apply them first (they add notification state, enquiry reference and WhatsApp follow-up tracking), then apply `supabase/migrations/008_role_based_access_and_grants.sql`. Verify:
   ```sql
   select has_table_privilege('authenticated','public.enquiries','select');
   select has_table_privilege('authenticated','public.products','update');
   select proname, prosecdef from pg_proc where proname in ('is_hycotex_staff','has_hycotex_role');
   select column_name from information_schema.columns
    where table_name = 'enquiries' and column_name in ('reference','whatsapp_follow_up');
   ```
2. **Live owner smoke test:** log in as the owner; confirm the dashboard loads without `42501`; submit one clearly labelled test enquiry from `/contact`; confirm it appears with a reference; then delete it in the SQL Editor (`delete from public.enquiries where email = '…'`).
3. **Per-role live test:** log in as a `sales` user and confirm inventory/product writes are rejected by RLS; log in as `inventory` and confirm quotation/order/payment writes are rejected. These are the checks the mocked tests cannot prove.
4. **Check Vercel production env:** `VITE_SUPABASE_URL` and the publishable key must be present at build time; the site cannot save without them.

### P1 — decide before/at launch

- Automatic team WhatsApp/email alert is **off**. Customer-side WhatsApp works. If staff want push alerts, configure Meta Cloud API + approved template or CallMeBot and verify `notifyStatus` becomes `sent`.
- Set `VITE_SITE_URL` so the sitemap is generated.
- `AdminSuppliers` is a placeholder (no supplier CRUD). Confirm whether that is acceptable for launch.
- No public order placement: the site is enquiry/quotation-led. Confirm the intended sales workflow (quote → bank transfer → admin-created order).
- Advisor/search endpoints are unset; confirm the degraded experience is acceptable.
- Owner transfer (`supabase/manual/owner_transfer.sql`) is deliberately unapplied; only run after human confirmation of the father's account.

### P2 — follow-up

- “Export PDF” is `window.print()`.
- Add a repeatable QA script/CI job for the mocked admin/enquiry flows if desired (current harness lives outside the repo).

---

## 9. Explicitly untested

- Live authenticated login, session refresh/expiry, logout, concurrent tabs.
- Live insert/update/delete for every admin module (payloads verified, persistence not).
- Live per-role RLS enforcement and grant presence.
- Real WhatsApp/email notification delivery.
- Supabase Storage product-image upload/delete.
- Order creation, payment verification and fulfilment transitions (no orders / no public checkout).
- AI advisor and web-research responses with live endpoints.
- Firefox, Safari, real iOS/Android devices, screen readers, keyboard-only audit, 320 px, 200 % zoom.
- Load/performance testing.

---

## 10. Recommended post-deploy verification (10 minutes)

1. Apply migration 008; run the privilege queries above.
2. Owner login → dashboard/enquiries/products load with real data.
3. Submit a labelled enquiry on `/contact` → reference displayed → WhatsApp opens → row visible in Admin → delete the row in SQL Editor.
4. Log in as `sales` and confirm `/admin/inventory` is blocked in UI **and** a direct REST write is rejected.
5. Open the site on a real phone: home, products, product detail, enquiry, WhatsApp link.
6. Confirm `sitemap.xml` exists and `VITE_SITE_URL` is set.
7. Check Vercel build logs for missing `VITE_SUPABASE_*` variables.

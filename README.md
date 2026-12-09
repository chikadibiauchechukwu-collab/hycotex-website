# HYCOTEX NIGERIA LIMITED — Website (v4)

A cinematic, specification-led industrial engineering website for HYCOTEX NIGERIA LIMITED, Port Harcourt.
Built with React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Three.js / React Three Fiber, Drei and GSAP.

## Status

**Verified in this environment**

- `npm run typecheck` — passes.
- `npm run build` — production build succeeds with no chunk-size warnings.
- `npm run dev` and `npm run preview` — both serve the site.
- Headless Chrome QC at an emulated 390 × 844 phone and 1440 px desktop:
  - every route loads with no console errors and no horizontal overflow;
  - mobile menu opens and closes with Escape;
  - hero and explorer WebGL render, the explosion animates, and the component index opens with all 15 parts;
  - the scroll story renders its 3D canvas on mobile and its readable static sequence under reduced motion;
  - enquiry validation blocks empty submissions, a saved enquiry returns a reference on screen, and WhatsApp opens with the same enquiry ready to send;
  - sitemap/robots generation was tested with a temporary `VITE_SITE_URL` and then rebuilt clean.

**Not verified here**

- Physical phones/tablets and real-device performance; Chrome's emulation cannot measure GPU or battery cost.
- Lighthouse scores.
- Whether WebGL is available on a given visitor's device — the site handles failure, but does not guarantee 3D.

Do a final pass on real hardware before launch using the checklist at the end of this file.

## Design direction

- **Palette:** graphite `#080B10` / obsidian `#050608` / dark steel `#151B24`; electric blue `#075DE8` / `#0879FF`; silver `#C6CDD6` / `#858E9B`; safety orange `#FF791F` used sparingly; warm white `#F4F6F8`.
- **Type:** Sora (display), Manrope (body), IBM Plex Mono (technical labels).
- **Tailwind token names are intentionally stable:** the `teal` scale now maps to electric industrial blue, and `ember` is the safety-orange accent. Existing classes keep compiling. See `tailwind.config.js`.
- Motion is heavy and precise: masked headline reveals, section reveals, scroll-scrubbed 3D disassembly. Reduced-motion preferences disable animation, parallax, auto-rotation and scroll scrubbing.

## Routes

| Route | Page |
| --- | --- |
| `/` | Home — cinematic hero, live 3D pump, scroll disassembly, interactive explorer, catalogue, solutions, applications |
| `/about` | Company profile, portrait, service areas, addresses |
| `/services` | Seven engineering service areas |
| `/products` | Machinery catalogue — searchable sourcing profiles (not stock listings) |
| `/products/:slug` | Equipment-family profile; `/products/centrifugal-pumps` includes the full 3D viewer |
| `/projects` | Application environments and project-publishing standards |
| `/quotation` | Validated quotation/enquiry form |
| `/contact` | Contact channels, address and enquiry form |
| `/privacy` | Privacy policy |
| `/terms` | Terms and conditions |
| any other URL | 404 page |

Additions since earlier builds: `/privacy`, `/terms`, and category-led machinery detail pages.

## The 3D pump — what it actually is

There are two genuine Three.js experiences, both using the same procedural assembly:

1. **Home hero (`src/components/home/HeroPump.tsx`)** — the live model, slow orbit, pointer parallax on desktop, cinematic entrance. The viewport is non-interactive so it never traps page scrolling. It lazy-loads the Three.js chunk, pauses when off-screen or the tab is hidden, and falls back to a technical side-elevation drawing when WebGL is unavailable.
2. **Scroll disassembly (`src/components/pump/PumpStorySection.tsx`)** — a tall section with a sticky viewport. GSAP ScrollTrigger maps scroll progress to camera position and exploded-view amount. It never hijacks the scroll wheel; a **Skip sequence** control is always visible. Reduced motion or no WebGL gets a readable static sequence instead.
3. **Interactive explorer (`src/components/pump/CentrifugalPumpExperience.tsx`)** — drag to orbit, zoom, **Assembled / Exploded**, exploded slider, reset view, and 15 selectable components with general engineering descriptions.

Honesty rules baked into the UI:

- The model is labelled **illustrative / procedural / not a HYCOTEX product** wherever it appears.
- Component text describes the function of that class of part. It is not a specification sheet, part number or performance claim.
- Do not describe a video as interactive 3D. The interactive viewer is real geometry rendered live; the scroll sequence is scroll-driven 3D, not a film.

No generated pump image, exploded render or disassembly video is shipped. If real HYCOTEX photography or a properly produced 15-second film is supplied later, add it as a labelled asset — keep the current disclosure text accurate for whichever medium is shown.

### Swapping in a real model

Parts, exploded offsets and story keyframes live in `src/components/pump/pumpData.ts`; geometry is in `pumpGeometry.ts` and assembled in `PumpModel.tsx`. To use a manufacturer GLB later, replace the relevant meshes in `PumpModel.tsx` and keep the same part IDs so selection, highlighting and the explorer index continue to work.

## Soundtrack

`src/components/audio/Soundtrack.tsx` generates an original ambient pad with the Web Audio API — no third-party recording is bundled or streamed, so there is no licensing exposure.

- Off by default; nothing is created or played until the visitor presses play.
- Play/pause, mute, volume slider and an active equalizer.
- Lives in the fixed header and persists across route changes.
- Preference is stored in `localStorage` only.

## Enquiry system

`src/components/forms/EnquiryForm.tsx` is shared by `/contact` and `/quotation`; `/enquiry` handles the catalogue cart and `/advisor` handles equipment quotations.

- Client-side validation for name, email, phone, interest, details and consent.
- Every submission is saved **directly to Supabase** through the restricted `submit_public_enquiry` RPC. It never opens an email client, and no email notification is sent.
- The confirmation screen shows a reference derived from the saved record, with a copy button. WhatsApp then opens automatically with the same enquiry and reference pre-written; the customer presses Send there to deliver the copy. Nothing is sent to WhatsApp until that Send.
- **Optional automatic WhatsApp alert.** After saving, the client also calls `/api/whatsapp-notify`, which sends the enquiry to the business WhatsApp number *if* a provider is configured — the official WhatsApp Business Cloud API, or CallMeBot into a normal WhatsApp number. Without it, the pre-filled WhatsApp flow above is the handoff. The confirmation screen states which actually happened; it never claims delivery that the provider did not accept.
- The team sees every enquiry in the Admin Dashboard (`/admin/enquiries`), where status and WhatsApp follow-up are recorded.
- If Supabase is not configured or the RPC fails, the form reports the failure truthfully and offers the direct WhatsApp fallback. It does not claim the enquiry was saved.

Required browser environment variables only (see `.env.example`):

```text
VITE_SUPABASE_URL
VITE_SUPABASE_PUBLISHABLE_KEY   # or VITE_SUPABASE_ANON_KEY
```

No service-role key or email provider is required. The only additional, optional server-side settings are the WhatsApp Cloud API ones below.

### Automatic WhatsApp alert (optional)

Server-only environment (Vercel → Project → Settings → Environment Variables; never `VITE_`):

```text
WHATSAPP_PROVIDER          Force "meta" or "callmebot"; blank = auto-detect
WHATSAPP_TO_NUMBER         Destination, digits only (default 2348033387738)
```

**Provider A — WhatsApp Business Cloud API (Meta, recommended for production)**

```text
WHATSAPP_CLOUD_TOKEN        Permanent WhatsApp Cloud API access token
WHATSAPP_PHONE_NUMBER_ID   Sender phone-number ID from Meta
WHATSAPP_TEMPLATE_NAME     Recommended: an approved utility template
WHATSAPP_TEMPLATE_LANG     Template language (default en_US)
WHATSAPP_API_VERSION       Graph API version (default v22.0)
```

**Provider B — CallMeBot relay into your NORMAL WhatsApp (no Meta setup; testing / low volume)**

```text
CALLMEBOT_API_KEY           API key from CallMeBot
```

CallMeBot setup (from CallMeBot's published instructions): add CallMeBot's
WhatsApp number **+34 644 94 58 67** to your contacts and send it
`I allow callmebot to send me messages`. It replies with your API key. Paste it
in `CALLMEBOT_API_KEY`. Set `WHATSAPP_PROVIDER=callmebot`, or leave it blank —
CallMeBot is used automatically when `CALLMEBOT_API_KEY` is set and no Meta
credentials are. With `WHATSAPP_TO_NUMBER` defaulting to `2348033387738`, your
normal WhatsApp receives a message per enquiry. Lost your key? Send the bot
`Recover APIKey`. CallMeBot is a free third-party relay, not an official
business API, and it rate-limits; **its free API is stated as for personal
use** — use Meta (or a paid relay) for commercial production. Its own terms
apply.

Provider auto-selection order when `WHATSAPP_PROVIDER` is blank: Meta if
`WHATSAPP_CLOUD_TOKEN` + `WHATSAPP_PHONE_NUMBER_ID` are set, else CallMeBot if
`CALLMEBOT_API_KEY` is set, else the in-site + customer-opened flow.

### Meta provider details (Provider A)

- Free-form `text` messages are only delivered inside a 24-hour customer-service window. For alerts that always arrive, create an **approved utility template** named by `WHATSAPP_TEMPLATE_NAME` whose body is, for example:

  ```
  New HYCOTEX enquiry {{1}}.
  Name: {{2}}
  Phone: {{3}}
  Summary: {{4}}
  ```

- Register a **dedicated sender number** for Cloud API rather than moving your normal HYCOTEX WhatsApp number; `WHATSAPP_TO_NUMBER` is the recipient, and it should consent to receive these alerts. (Your number receiving the alert does not itself need Cloud API.)
- Meta charges per delivered message/template depending on current pricing and recipient country; check Meta's current rates.
- The server sends free-form text if no template is named. CallMeBot always sends text.

**Reliability:** `api/whatsapp-notify.ts` rate-limits and de-duplicates repeated references. The client only shows *"The team was also notified automatically on WhatsApp."* when the provider returns success; otherwise it says the alert did not go through and points the customer at the pre-filled WhatsApp tab. It never shows a fake success.

Payload saved for each enquiry:

```json
{
  "name": "…",
  "company": "…",        // optional
  "email": "…",
  "phone": "…",
  "deliveryLocation": "…",
  "interest": "…",
  "details": "…",
  "items": [{ "name": "…", "categoryName": "…", "quantity": 1 }],
  "preferredContact": "WhatsApp",
  "source": "contact-page" | "quotation-page" | "product-enquiry" | "equipment-advisor"
}
```

Migration 007 provides the stored reference, WhatsApp follow-up tracking and database-level duplicate/rate limiting. It is applied to the live project.

## SEO

- `index.html` carries base title, description, Open Graph/Twitter metadata, theme colours and Organization JSON-LD.
- `src/hooks/useDocumentTitle.ts` updates title, description, Open Graph/Twitter title and canonical URL per route.
- `public/robots.txt` allows crawling.
- A sitemap needs absolute URLs. The production domain has not been confirmed, so it is **generated at build time only when `VITE_SITE_URL` is set**:

```powershell
$env:VITE_SITE_URL="https://www.your-confirmed-domain.com"
npm run build
```

`scripts/seo.mjs` then writes `dist/sitemap.xml` (all routes, including equipment profiles) and a sitemap-aware `dist/robots.txt`. Without the variable, the build still succeeds and no invented domain is published.

The site is a single-page app: configure the host to rewrite unknown paths to `index.html`, otherwise deep links such as `/products/centrifugal-pumps` will 404 at the server.

## Run it

Requirements: Node.js 20.19+ or 22.12+.

```powershell
npm install
npm run typecheck
npm run build
npm run dev
```

Copy `.env.example` to `.env` and set only what is confirmed. Never commit `.env`.

## Content-integrity rules

These are deliberate product decisions, not unfinished copy:

- `src/data/products.ts` and `src/data/projects.ts` are intentionally empty. No demonstration products, prices, clients, capacities, certifications, awards or completed projects are invented.
- Machinery entries are **sourcing profiles**: equipment families HYCOTEX sources and supports. They do not imply stock, brand, model, capacity, price or lead time.
- Category illustrations are technical line drawings labelled **illustrative**.
- The About page states that history, registrations, certifications and the representative's full profile are published only once supplied and verified.
- The public contact channels are telephone and WhatsApp. The company email remains an internal record only; it is not displayed and no mailto link is offered. Enquiries are submitted inside the website and saved to Supabase. To restore public email later, verify a monitored mailbox and set `VITE_PUBLIC_EMAIL_ENABLED=true` (see `docs/EMAIL_RESTORE.md`).
- Business hours and delivery terms are not promised until confirmed.

## Assets

Present:

- `public/images/founder.jpg` — supplied company representative photograph, used on About with an "actual photo" label.
- `public/images/brand-winch.webp` — brand artwork extracted from supplied material; labelled illustrative, not stock.
- `public/favicon.svg`

Not present and not referenced anywhere: generated pump hero renders, exploded renders, project photography, client logos, a disassembly video.

## Structure (main additions)

```
scripts/seo.mjs                         post-build sitemap/robots generation
src/
├─ components/
│  ├─ home/HeroPump.tsx                 live hero 3D stage with fallbacks
│  ├─ audio/Soundtrack.tsx              original generative Web Audio ambience
│  ├─ catalogue/EquipmentGlyph.tsx      technical line drawings
│  ├─ catalogue/CategoryCard.tsx        machinery sourcing-profile card
│  ├─ forms/EnquiryForm.tsx             validated, non-faking enquiry form
│  └─ pump/                             procedural 3D assembly + experiences
├─ data/equipment.ts                    sourcing profiles (no stock claims)
├─ lib/enquiry.ts                       enquiry payload types
├─ hooks/useDocumentTitle.ts            per-page metadata + canonical
└─ pages/                               Home, About, Services, Products, ProductDetail,
                                        Projects, Quotation, Contact, Privacy, Terms, NotFound
```

## Pre-launch browser checklist

1. All routes load at 390 px, 768 px and 1440 px with no horizontal scroll.
2. Home hero: live 3D appears, orbits slowly, does not block scrolling; fallback drawing appears with WebGL disabled.
3. Scroll disassembly scrubs smoothly, **Skip sequence** works, and reduced-motion shows the static sequence.
4. Explorer: rotate, zoom, assembled/exploded, slider, reset, all 15 components selectable by click and index.
5. Soundtrack: silent on load; play/pause, mute and volume work; playback continues across navigation.
6. Enquiry form: validation messages, in-site save with an on-screen reference and copy button, and WhatsApp opening with the enquiry ready to send.
7. Header transparent over hero, dark glass after scroll; mobile menu traps nothing and closes on navigation/Escape.
8. Footer, legal links, 404, canonical URLs and sitemap output (when `VITE_SITE_URL` is set).
9. Lighthouse/performance on a mid-range phone; confirm the Three.js chunk is lazy-loaded and only one 3D context runs at a time.

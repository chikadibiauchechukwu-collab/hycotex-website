# HYCOTEX — Vercel production deployment

This is the deployment reference for the current zero-budget setup. It does
not contain credentials.

## Build settings

| Setting | Value |
| --- | --- |
| Framework preset | Vite |
| Install command | `npm install` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Node.js | 20.x or 22.x |

Vercel detects `api/*.ts` as serverless functions automatically. No
`vercel.json` is required.

## Environment variables

Set these in **Vercel → Project → Settings → Environment Variables** for the
**Production** environment. Add them to Preview too if preview deployments
should submit enquiries.

### Required (browser build)

| Name | Notes |
| --- | --- |
| `VITE_SUPABASE_URL` | `https://<project-ref>.supabase.co` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Publishable/anon key only. `VITE_SUPABASE_ANON_KEY` is accepted as a fallback. |

These values are embedded in the browser bundle. Never put a service-role key
in a `VITE_*` variable.

### Recommended (browser build)

| Name | Notes |
| --- | --- |
| `VITE_SITE_URL` | Final production origin, no trailing slash. Required only for `sitemap.xml` and the sitemap-aware `robots.txt`. Leave empty until the domain is confirmed. |

### Optional frontend endpoints

| Name | Default / purpose |
| --- | --- |
| `VITE_SEARCH_ENDPOINT` | Optional supplier-search proxy. |
| `VITE_AI_ENDPOINT` | Optional AI assistant proxy. |

### Optional server-side feature

| Name | Purpose |
| --- | --- |
| `SERPER_API_KEY` | Enables `/api/search` supplier search. Server-only. |

## In-site enquiry save

Enquiries are saved by the browser directly through the restricted
`submit_public_enquiry` Supabase RPC. There is no `/api/enquiry` function, no
service-role key requirement, no notification email and no mailto handoff.

- The customer sees a `HYC-ENQ-...` reference on screen and can copy it.
- The team sees the enquiry in the admin dashboard.
- WhatsApp then opens automatically with the enquiry and reference ready to send.
  Nothing is sent until the customer presses Send in WhatsApp.

## Deployment steps

1. Push the release commit to the GitHub branch connected to Vercel.
2. Confirm the Vercel project builds from that branch.
3. Add the required Production environment variables.
4. Deploy.
5. Set `VITE_SITE_URL` to the final domain and redeploy once the domain is
   known, so the sitemap is generated.
6. Submit one real test enquiry from the live site and confirm:
   - the success screen shows a `HYC-ENQ-...` reference;
   - the row appears in Supabase `enquiries` and `enquiry_items`;
   - WhatsApp opens with the enquiry and reference ready to send;
   - the admin dashboard shows the enquiry, reference and follow-up status.
7. Delete the test enquiry through the admin dashboard or the scoped cleanup
   query. Do not run broad deletes against production.

## Security rules

- Never commit `.env`, `.env.local`, backups or tokens.
- Only the publishable/anon Supabase key belongs in the browser build.
- Never put a service-role key in a `VITE_*` variable.
- Rotate any key that is accidentally exposed.

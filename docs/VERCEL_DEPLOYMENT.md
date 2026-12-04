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
| `VITE_COMPANY_EMAIL` | Public company address. Falls back to the built-in HYCOTEX address. |
| `VITE_OWNER_EMAIL` | Public owner address shown in the footer/contact page. |
| `VITE_SITE_URL` | Final production origin, no trailing slash. Required only for `sitemap.xml` and the sitemap-aware `robots.txt`. Leave empty until the domain is confirmed. |

### Optional frontend endpoints

| Name | Default / purpose |
| --- | --- |
| `VITE_ENQUIRY_ENDPOINT` | Defaults to `/api/enquiry`. Do not put credentials here. |
| `VITE_SEARCH_ENDPOINT` | Optional supplier-search proxy. |
| `VITE_AI_ENDPOINT` | Optional AI assistant proxy. |

### Optional server-side features

| Name | Purpose |
| --- | --- |
| `SUPABASE_URL` | Server-side Supabase URL. Falls back to `VITE_SUPABASE_URL`. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only. Enables `/api/enquiry` to save with the service role and update notification status. Never expose this to the browser. |
| `ENQUIRY_TO_EMAIL` | Recipient for enquiry notifications. |
| `ENQUIRY_FROM_EMAIL` | Verified sender address. |
| `RESEND_API_KEY` **or** `BREVO_API_KEY` | Email provider. Configure at most one. |
| `ENQUIRY_DEBUG` | Set to `true` only temporarily for extra server logs. |
| `SERPER_API_KEY` | Enables `/api/search` supplier search. |

## Zero-budget mode

If `SUPABASE_SERVICE_ROLE_KEY` is not set:

- `/api/enquiry` returns `503` and the browser falls back to the restricted
  `submit_public_enquiry` RPC.
- The enquiry is still saved in Supabase.
- The admin dashboard shows the email as not configured. This is expected.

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
   - the WhatsApp hand-off opens with the reference and details;
   - the admin dashboard shows the enquiry, reference and follow-up status.
7. Delete the test enquiry through the admin dashboard or the scoped cleanup
   query. Do not run broad deletes against production.

## Security rules

- Never commit `.env`, `.env.local`, backups, tokens or service-role keys.
- Never add `SUPABASE_SERVICE_ROLE_KEY` as a `VITE_*` variable.
- Keep the Supabase service-role key server-side only.
- Rotate any key that is accidentally exposed.

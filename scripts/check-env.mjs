/**
 * Environment readiness check for the in-site HYCOTEX enquiry system.
 *
 * Usage: npm run check:env
 *
 * Reads .env.local and .env (without overriding existing process.env values).
 * Secret values are never printed — only their presence.
 *
 * Enquiries are saved by the browser through the restricted
 * `submit_public_enquiry` RPC. No server-side service key, email provider or
 * notification service is required.
 */

import fs from 'node:fs';

function loadEnvFiles() {
  for (const file of ['.env.local', '.env']) {
    if (!fs.existsSync(file)) continue;
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (!match) continue;
      const key = match[1];
      if (process.env[key] !== undefined) continue;
      let value = match[2].trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      process.env[key] = value;
    }
  }
}

loadEnvFiles();

const has = (key) => typeof process.env[key] === 'string' && process.env[key].trim() !== '';

const urlKey = has('VITE_SUPABASE_URL') ? 'VITE_SUPABASE_URL' : null;
const keyName = has('VITE_SUPABASE_PUBLISHABLE_KEY')
  ? 'VITE_SUPABASE_PUBLISHABLE_KEY'
  : has('VITE_SUPABASE_ANON_KEY')
    ? 'VITE_SUPABASE_ANON_KEY'
    : null;

const checks = [
  {
    name: 'VITE_SUPABASE_URL',
    ok: Boolean(urlKey),
    note: urlKey ?? 'Required: the project URL from Supabase → Project Settings → API.',
  },
  {
    name: 'VITE_SUPABASE_PUBLISHABLE_KEY (or VITE_SUPABASE_ANON_KEY)',
    ok: Boolean(keyName),
    note: keyName ?? 'Required: the publishable/anon key. Never use the service_role key here.',
  },
];

console.log('HYCOTEX enquiry system — environment check\n');
console.log('In-site save path (required):');
for (const check of checks) {
  const state = check.ok ? 'OK     ' : 'MISSING';
  console.log(`  ${state}  ${check.name}  [${check.note}]`);
}

console.log('');
if (checks.some((check) => !check.ok)) {
  console.log('Missing required browser variable(s). Enquiries cannot be saved until these are set.');
  process.exit(1);
}

console.log('Browser save path is configured.');
console.log('No service-role key or email provider is required: enquiries stay in Supabase.');

const metaWhatsApp = has('WHATSAPP_CLOUD_TOKEN') && has('WHATSAPP_PHONE_NUMBER_ID');
const callmebotWhatsApp = has('CALLMEBOT_API_KEY');
const whatsappConfigured = metaWhatsApp || callmebotWhatsApp;
console.log('');
console.log('Automatic WhatsApp alert (optional, server-side):');
console.log(`  ${metaWhatsApp ? 'OK     ' : 'OFF    '}  Meta Cloud API  [WHATSAPP_CLOUD_TOKEN + WHATSAPP_PHONE_NUMBER_ID]`);
console.log(`  ${callmebotWhatsApp ? 'OK     ' : 'OFF    '}  CallMeBot       [CALLMEBOT_API_KEY; free normal-WhatsApp relay]`);
console.log(
  `  ${has('WHATSAPP_TEMPLATE_NAME') ? 'OK     ' : 'OFF    '}  WHATSAPP_TEMPLATE_NAME  [Meta approved template; otherwise in-24h-window text]`,
);
console.log(
  whatsappConfigured
    ? 'An automatic WhatsApp notification provider is configured.'
    : 'Falls back to opening pre-filled WhatsApp for the customer.',
);

console.log('Optional: VITE_SITE_URL for sitemap generation, VITE_AI_ENDPOINT, VITE_SEARCH_ENDPOINT.');
process.exit(0);

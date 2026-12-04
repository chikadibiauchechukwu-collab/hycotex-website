/**
 * Environment readiness check for the zero-budget HYCOTEX enquiry system.
 *
 * Usage: npm run check:env
 *
 * Reads .env.local and .env (without overriding existing process.env values).
 * Secret values are never printed — only their presence.
 *
 * The browser save path needs only the publishable Supabase values. The
 * service-role key and email provider are optional enhancements: without them
 * the app saves through the restricted public RPC and reports email as
 * "not configured" instead of faking a delivery.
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

const supabaseUrl = has('VITE_SUPABASE_URL')
  ? 'VITE_SUPABASE_URL'
  : has('SUPABASE_URL')
    ? 'SUPABASE_URL (fallback)'
    : null;

const publishable = has('VITE_SUPABASE_PUBLISHABLE_KEY')
  ? 'VITE_SUPABASE_PUBLISHABLE_KEY'
  : has('VITE_SUPABASE_ANON_KEY')
    ? 'VITE_SUPABASE_ANON_KEY'
    : null;

const provider = has('RESEND_API_KEY')
  ? 'RESEND_API_KEY'
  : has('BREVO_API_KEY')
    ? 'BREVO_API_KEY'
    : null;

const core = [
  { name: 'VITE_SUPABASE_URL (or SUPABASE_URL)', ok: Boolean(supabaseUrl), note: supabaseUrl ?? '' },
  {
    name: 'VITE_SUPABASE_PUBLISHABLE_KEY (or VITE_SUPABASE_ANON_KEY)',
    ok: Boolean(publishable),
    note: publishable ?? '',
  },
];

const optional = [
  { name: 'SUPABASE_SERVICE_ROLE_KEY (server-side save + email)', ok: has('SUPABASE_SERVICE_ROLE_KEY') },
  { name: 'ENQUIRY_TO_EMAIL', ok: has('ENQUIRY_TO_EMAIL') },
  { name: 'ENQUIRY_FROM_EMAIL (verified sender)', ok: has('ENQUIRY_FROM_EMAIL') },
  { name: 'RESEND_API_KEY or BREVO_API_KEY', ok: Boolean(provider), note: provider ?? '' },
];

console.log('HYCOTEX enquiry system — environment check\n');

console.log('Browser save path (required):');
for (const check of core) {
  const state = check.ok ? 'OK     ' : 'MISSING';
  const note = check.note ? `  [${check.note}]` : '';
  console.log(`  ${state}  ${check.name}${note}`);
}

console.log('\nServer-side email and atomic save (optional, zero-budget works without it):');
for (const check of optional) {
  const state = check.ok ? 'OK     ' : 'OPTIONAL';
  const note = check.note ? `  [${check.note}]` : '';
  console.log(`  ${state}  ${check.name}${note}`);
}

const coreMissing = core.filter((check) => !check.ok);
const emailMissing = optional.filter((check) => !check.ok);

console.log('');
if (coreMissing.length > 0) {
  console.log(`${coreMissing.length} required browser variable(s) missing. The site cannot save enquiries until these are set.`);
  process.exit(1);
}

console.log('Browser save path is configured.');
if (optional[0].ok) {
  console.log('The serverless API can save atomically and record notification status.');
} else {
  console.log('No service-role key: the browser saves through the restricted public RPC.');
  console.log('This is the expected zero-budget configuration.');
}

if (emailMissing.length === 0) {
  console.log('Email notification is fully configured.');
} else {
  console.log('Email notification is not configured; saved enquiries will show');
  console.log('"Email not configured" in the admin dashboard. This is honest, not an error.');
}

console.log('\nNext: npm run test:enquiry   (offline checks; no network)');
process.exit(0);

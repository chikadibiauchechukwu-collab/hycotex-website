/**
 * Enquiry service test.
 *
 * Usage:
 *   npm run test:enquiry            # offline checks only (no network, no DB)
 *   npm run test:enquiry -- --live  # one real submission (writes to Supabase)
 *
 * Offline checks always run:
 *   - wrong HTTP method is rejected;
 *   - invalid name/email/phone/location are rejected;
 *   - the honeypot field is rejected;
 *   - Resend/Brevo request bodies use the customer address as Reply-To;
 *   - a provider error is surfaced, not swallowed;
 *   - the enquiry reference and WhatsApp message are generated correctly;
 *   - no service-role secret is referenced by frontend code.
 *
 * With --live, the real handler is invoked with the configured environment and
 * one clearly-labelled test enquiry is stored. It also retries the same payload
 * to verify duplicate handling once migration 007 is applied.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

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

const live = process.argv.includes('--live');
const handlerUrl = pathToFileURL(path.join(process.cwd(), 'api/enquiry.ts')).href;
const messageUrl = pathToFileURL(path.join(process.cwd(), 'src/lib/enquiryMessage.ts')).href;
const mod = await import(handlerUrl);
const handler = mod.default;
const { sendWithResend, sendWithBrevo, buildEmail } = mod;
const { enquiryReference, buildEnquiryWhatsAppMessage } = await import(messageUrl);

function fakeResponse() {
  let statusCode = 200;
  const res = {
    status(code) {
      statusCode = code;
      return res;
    },
    setHeader() {},
    json(body) {
      return { code: statusCode, body };
    },
  };
  return res;
}

function call(req) {
  return handler(req, fakeResponse());
}

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

// ---------------------------------------------------------------------------
// 1. Offline handler checks
// ---------------------------------------------------------------------------
const methodResult = await call({ method: 'GET' });
assert.equal(methodResult.code, 405, 'GET must be rejected');
assert.equal(methodResult.body.saved, false);

const invalidResult = await call({
  method: 'POST',
  body: { name: 'A', email: 'not-an-email', phone: '1' },
});
assert.equal(invalidResult.code, 400, 'invalid payload must be rejected');
assert.equal(invalidResult.body.saved, false);

const badPhone = await call({
  method: 'POST',
  body: { name: 'Test Customer', email: 'customer@example.com', phone: '123', deliveryLocation: 'Port Harcourt' },
});
assert.equal(badPhone.code, 400, 'invalid phone must be rejected');

const badLocation = await call({
  method: 'POST',
  body: { name: 'Test Customer', email: 'customer@example.com', phone: '08030000000', deliveryLocation: '' },
});
assert.equal(badLocation.code, 400, 'missing delivery location must be rejected');

const honeypot = await call({
  method: 'POST',
  body: {
    name: 'Spam Bot',
    email: 'bot@example.com',
    phone: '08030000000',
    deliveryLocation: 'Port Harcourt',
    hp_field: 'https://spam.example',
  },
});
assert.equal(honeypot.code, 400, 'honeypot submissions must be rejected');
assert.equal(honeypot.body.saved, false);

// ---------------------------------------------------------------------------
// 2. Reference and WhatsApp message checks
// ---------------------------------------------------------------------------
assert.equal(
  enquiryReference('123e4567-e89b-12d3-a456-426614174000'),
  'HYC-ENQ-123E4567',
  'reference must be stable and readable',
);
assert.equal(enquiryReference(null), '');

const whatsappMessage = buildEnquiryWhatsAppMessage({
  reference: 'HYC-ENQ-123E4567',
  name: 'Test Customer',
  phone: '08030000000',
  email: 'customer@example.com',
  location: 'Port Harcourt, Rivers',
  items: [
    { name: 'Centrifugal pump', categoryName: 'Pumps', quantity: 2 },
    { name: 'Electric motor', quantity: 1 },
  ],
  details: 'Duty point 50 m3/h',
  sourceLabel: 'product enquiry',
});
assert.ok(whatsappMessage.includes('HYC-ENQ-123E4567'), 'message must include the reference');
assert.ok(whatsappMessage.includes('Test Customer'), 'message must include the customer name');
assert.ok(whatsappMessage.includes('08030000000'), 'message must include the phone');
assert.ok(whatsappMessage.includes('Centrifugal pump'), 'message must include equipment');
assert.ok(whatsappMessage.includes('× 2'), 'message must include quantity');
assert.ok(whatsappMessage.includes('recorded in the HYCOTEX enquiry system'), 'message must state it was recorded');

// ---------------------------------------------------------------------------
// 3. Email builder / provider payload checks (mocked fetch)
// ---------------------------------------------------------------------------
const realFetch = globalThis.fetch;
const calls = [];
globalThis.fetch = async (url, init) => {
  calls.push({ url, init });
  return { ok: true, status: 200, json: async () => ({ id: 'mock' }) };
};

try {
  const mail = buildEmail('test-uuid', {
    name: 'Test Customer',
    email: 'customer@example.com',
    phone: '08030000000',
    deliveryLocation: 'Port Harcourt, Rivers',
    company: 'Test Co',
    interest: 'Pump',
    details: 'Test details',
    preferredContact: 'Email',
    source: 'contact-page',
    items: [{ name: 'Centrifugal pump', categoryName: 'Pumps', quantity: 2 }],
  });
  assert.ok(mail.subject.includes('Test Customer'));
  assert.ok(mail.text.includes('Reference: HYC-ENQ-TESTUUID'));
  assert.ok(mail.text.includes('Internal id: test-uuid'));

  const args = {
    apiKey: 'test-key',
    from: 'HYCOTEX Website <enquiries@example.com>',
    to: 'hycotexnigerialimited2017@gmail.com',
    replyTo: 'customer@example.com',
    subject: 'New enquiry',
    text: 'plain body',
    html: '<p>html body</p>',
  };

  assert.equal((await sendWithResend(args)).ok, true);
  const resendBody = JSON.parse(calls[0].init.body);
  assert.equal(resendBody.reply_to, 'customer@example.com', 'Resend Reply-To must be the customer');
  assert.equal(resendBody.from, args.from);
  assert.deepEqual(resendBody.to, ['hycotexnigerialimited2017@gmail.com']);

  assert.equal((await sendWithBrevo(args)).ok, true);
  const brevoBody = JSON.parse(calls[1].init.body);
  assert.equal(brevoBody.replyTo.email, 'customer@example.com', 'Brevo Reply-To must be the customer');
  assert.equal(brevoBody.sender.email, 'enquiries@example.com');

  globalThis.fetch = async () => ({
    ok: false,
    status: 401,
    json: async () => ({ message: 'Invalid API key' }),
  });
  const failure = await sendWithResend(args);
  assert.equal(failure.ok, false);
  assert.ok(failure.error.includes('401'));
} finally {
  globalThis.fetch = realFetch;
}

// ---------------------------------------------------------------------------
// 4. Security / secret-exposure checks
// ---------------------------------------------------------------------------
const frontendFiles = walk('src').filter((file) => /\.(ts|tsx)$/.test(file));
for (const file of frontendFiles) {
  const text = fs.readFileSync(file, 'utf8');
  assert.ok(
    !/VITE_[A-Z0-9_]*SERVICE_ROLE/i.test(text),
    `frontend file must not reference a VITE service-role variable: ${file}`,
  );
}

const apiText = fs.readFileSync('api/enquiry.ts', 'utf8');
assert.ok(
  !apiText.includes('VITE_SUPABASE_SERVICE_ROLE_KEY'),
  'the API must read the service-role key from the server environment only',
);

if (fs.existsSync('dist/assets')) {
  for (const file of walk('dist/assets').filter((name) => name.endsWith('.js'))) {
    const text = fs.readFileSync(file, 'utf8');
    assert.ok(
      !/SUPABASE_SERVICE_ROLE_KEY|service_role/i.test(text),
      `production bundle must not contain a service-role key: ${file}`,
    );
  }
}

const schema = fs.readFileSync('supabase/migrations/001_hycotex_admin_schema.sql', 'utf8');
assert.ok(schema.includes('alter table public.enquiries enable row level security;'), 'enquiries must have RLS enabled');
assert.ok(
  schema.includes('create policy "Staff can manage business tables" on public.enquiries'),
  'enquiries must be restricted to staff',
);
assert.ok(
  !/create policy[^;]+on public\.enquiries[^;]+for select[^;]+using \(true\)/i.test(schema),
  'no public SELECT policy may exist on enquiries',
);

const rpc = fs.readFileSync('supabase/migrations/003_operations_and_storage.sql', 'utf8');
assert.ok(
  rpc.includes('grant execute on function public.submit_public_enquiry'),
  'the restricted public RPC must remain callable by anon',
);

console.log('Offline checks passed: method, validation, honeypot, reference, WhatsApp message,');
console.log('Reply-To, provider errors, frontend secret scan and RLS static checks.');

// ---------------------------------------------------------------------------
// 5. Optional live submission
// ---------------------------------------------------------------------------
const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
const publishableKey = (
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  process.env.VITE_SUPABASE_ANON_KEY ||
  ''
).trim();
const canLiveServer = Boolean(supabaseUrl && serviceKey);
const canLiveAnon = Boolean(supabaseUrl && publishableKey);

if (live) {
  assert.ok(
    canLiveServer || canLiveAnon,
    '--live requires SUPABASE_URL plus SUPABASE_SERVICE_ROLE_KEY or VITE_SUPABASE_PUBLISHABLE_KEY.',
  );

  if (canLiveServer) {
    const payload = {
      name: 'HYCOTEX Automated Delivery Test',
      email: 'test@example.com',
      phone: '08030000000',
      deliveryLocation: 'Port Harcourt, Rivers',
      details: 'Automated delivery test from scripts/test-enquiry.mjs. Safe to delete.',
      preferredContact: 'Email',
      source: 'contact-page',
    };

    const result = await call({ method: 'POST', body: payload });
    console.log('\nLive result:');
    console.log(JSON.stringify(result, null, 2));

    assert.equal(result.code, 200, `expected 200, got ${result.code}`);
    assert.equal(result.body.saved, true, 'enquiry must be saved');
    assert.match(String(result.body.reference), /^HYC-ENQ-[A-Z0-9]{8}$/, 'a reference must be returned');
    console.log('\nSaved enquiry id:', result.body.id);
    console.log('Reference:', result.body.reference);
    console.log('Email status:', result.body.emailStatus);
    if (result.body.emailStatus !== 'sent') {
      console.log('Email was not sent. This is expected without a provider and is reported honestly.');
    }

    // Duplicate retry. Migration 007 returns the same record; without it a new
    // row is created. Report the result instead of pretending dedupe ran.
    const retry = await call({ method: 'POST', body: payload });
    if (retry.body.id === result.body.id) {
      console.log('Duplicate retry correctly returned the same enquiry record.');
    } else {
      console.log('Note: duplicate retry created a second row. Apply migration 007 to enable dedupe.');
    }
  } else {
    // Zero-budget mode: exercise the same public RPC the browser uses.
    const headers = {
      apikey: publishableKey,
      Authorization: `Bearer ${publishableKey}`,
      'Content-Type': 'application/json',
    };
    const rpcBody = {
      p_full_name: 'HYCOTEX Automated RPC Test (safe to delete)',
      p_email: `system-test-${Date.now()}@example.com`,
      p_phone: '08030000000',
      p_delivery_location: 'Port Harcourt, Rivers',
      p_company_name: 'Automated verification',
      p_preferred_contact: 'Email',
      p_additional_requirements:
        'Automated zero-budget RPC test from scripts/test-enquiry.mjs. Safe to delete.',
      p_items: [{ product_name: 'Verification pump', category_name: 'Pumps', quantity: 2 }],
    };

    const submit = async () => {
      const response = await fetch(`${supabaseUrl}/rest/v1/rpc/submit_public_enquiry`, {
        method: 'POST',
        headers,
        body: JSON.stringify(rpcBody),
      });
      const text = await response.text();
      return { status: response.status, body: text.replace(/^"|"$/g, '') };
    };

    const first = await submit();
    assert.equal(first.status, 200, `RPC failed: ${first.status} ${first.body}`);
    assert.match(first.body, /^[0-9a-f-]{36}$/i, 'the RPC must return the saved enquiry UUID');
    assert.equal(enquiryReference(first.body), `HYC-ENQ-${first.body.replace(/-/g, '').slice(0, 8).toUpperCase()}`);

    const second = await submit();
    console.log('\nZero-budget live RPC save succeeded.');
    console.log('Saved enquiry id:', first.body);
    console.log('Reference:', enquiryReference(first.body));
    if (second.body === first.body) {
      console.log('Duplicate retry correctly returned the same enquiry record.');
    } else {
      console.log('Note: duplicate retry created a second row. Apply migration 007 to enable dedupe.');
    }

    const read = await fetch(`${supabaseUrl}/rest/v1/enquiries?select=id&limit=1`, { headers });
    assert.notEqual(read.status, 200, 'anonymous visitors must not be able to read enquiries');
    console.log(`Anonymous read correctly blocked (HTTP ${read.status}).`);
  }
} else if (!canLiveServer && canLiveAnon) {
  const result = await call({
    method: 'POST',
    body: {
      name: 'Config Check',
      email: 'test@example.com',
      phone: '08030000000',
      deliveryLocation: 'Port Harcourt, Rivers',
    },
  });
  assert.equal(result.code, 503, 'the serverless API must report 503 without a service-role key');
  console.log('Zero-budget mode: the browser saves through the public RPC.');
  console.log('Run npm run test:enquiry -- --live to write one labelled test enquiry.');
} else if (!canLiveServer && !canLiveAnon) {
  const result = await call({
    method: 'POST',
    body: {
      name: 'Config Check',
      email: 'test@example.com',
      phone: '08030000000',
      deliveryLocation: 'Port Harcourt, Rivers',
    },
  });
  assert.equal(result.code, 503, 'unconfigured service must report 503, not fake success');
  console.log('Unconfigured service correctly returns 503 (no fake success).');
} else {
  console.log('Supabase is configured. Pass --live to submit a real test enquiry.');
}

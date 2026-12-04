import { useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2, Mail, MessageCircle, Minus, Plus, Send, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { NIGERIAN_STATES } from '@/data/marketplace';
import { listMarketplaceProducts } from '@/services/marketplaceRepository';
import { services } from '@/data/services';
import { siteConfig } from '@/config/site';
import { useEnquiryCart } from '@/context/EnquiryCartContext';
import { resolvePricing } from '@/lib/pricing';
import { formatNaira } from '@/lib/format';
import { enquiryWhatsAppLink, whatsappLink } from '@/lib/whatsapp';
import type { EmailNotificationStatus, EnquiryPayload } from '@/lib/enquiry';
import { submitEnquiryToHycotex } from '@/services/enquirySubmission';
import type { EnquiryCartItem, EnquiryItemPayload } from '@/types';

interface Props {
  source: EnquiryPayload['source'];
  presetInterest?: string;
}

interface FormState {
  name: string;
  company: string;
  email: string;
  phone: string;
  state: string;
  deliveryLocation: string;
  interest: string;
  quantity: string;
  details: string;
  consent: boolean;
}

type Errors = Partial<Record<keyof FormState, string>>;

const fieldClass =
  'w-full rounded-sm border border-charcoal-200 bg-white px-3.5 py-3 text-sm text-graphite-950 placeholder:text-charcoal-500 transition-colors focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20';

function validate(f: FormState, hasCartItems: boolean): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 2) e.name = 'Please enter your full name.';
  if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = 'Please enter a valid email address.';
  if (f.phone.replace(/\D/g, '').length < 10) e.phone = 'Please enter a valid phone number.';
  if (!f.state.trim()) e.state = 'Please select the Nigerian state for delivery.';
  if (f.deliveryLocation.trim().length < 3) e.deliveryLocation = 'Please enter the delivery town or site address.';
  if (!hasCartItems && !f.interest.trim()) e.interest = 'Choose a product or service, or type your own.';
  if (f.details.trim().length < 10) e.details = 'Please describe your requirements (at least a sentence).';
  if (!f.consent) e.consent = 'Please confirm that we may contact you about this enquiry.';
  return e;
}

function buildMessage(f: FormState, cartItems: EnquiryCartItem[], verifiedTotalNgn: number): string {
  const lines = [
    `Order / Quotation Request — HYCOTEX website`,
    `Name: ${f.name.trim()}`,
    f.company.trim() ? `Company: ${f.company.trim()}` : '',
    `Email: ${f.email.trim()}`,
    `Phone: ${f.phone.trim()}`,
    `State: ${f.state}`,
    `Delivery Location: ${f.deliveryLocation.trim()}`,
    '',
  ];

  if (cartItems.length > 0) {
    lines.push('Selected Equipment:');
    for (const item of cartItems) {
      const pricing = resolvePricing({
        id: item.productId,
        slug: item.slug,
        name: item.name,
        sku: item.sku ?? '',
        categorySlug: item.categorySlug,
        images: [],
        specifications: [],
        pricingStatus: item.pricingStatus,
        priceNgn: item.priceNgn,
        priceVerifiedAt: item.priceVerifiedAt,
        verificationExpiryDays: item.verificationExpiryDays,
      });
      const priceNote =
        pricing.kind === 'confirmed'
          ? ` — ${formatNaira(pricing.priceNgn * item.quantity)} (verified)`
          : ' — Request Current Price';
      lines.push(`• ${item.name} × ${item.quantity}${priceNote}`);
    }
    if (verifiedTotalNgn > 0) {
      lines.push(`Estimated Verified Subtotal: ${formatNaira(verifiedTotalNgn)}`);
    }
  } else {
    lines.push(`Product / Service: ${f.interest.trim()}`);
    lines.push(`Quantity: ${f.quantity || '1'}`);
  }

  lines.push('', 'Additional Requirements:', f.details.trim());
  return lines.filter((line) => line !== undefined && line !== null).join('\n');
}

export function EnquiryForm({ source, presetInterest = '' }: Props) {
  const { items: cartItems, verifiedEstimate, updateQuantity, removeItem, clearCart } = useEnquiryCart();
  const [form, setForm] = useState<FormState>({
    name: '',
    company: '',
    email: '',
    phone: '',
    state: '',
    deliveryLocation: '',
    interest: presetInterest,
    quantity: '1',
    details: '',
    consent: false,
  });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [errorText, setErrorText] = useState('');
  const [lastMessage, setLastMessage] = useState('');
  const [emailStatus, setEmailStatus] = useState<EmailNotificationStatus | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [submittedReference, setSubmittedReference] = useState<string | null>(null);
  const [savedWhatsAppHref, setSavedWhatsAppHref] = useState('');
  const lastSubmitRef = useRef(0);

  const options = useMemo(
    () => ({
      services: services.map((s) => s.name),
      equipment: Array.from(new Set(listMarketplaceProducts().map((p) => p.name))),
    }),
    [],
  );

  const set = (key: keyof FormState) => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const err = (k: keyof FormState) =>
    errors[k] ? (
      <p id={`enq-${k}-error`} className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700">
        <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
        {errors[k]}
      </p>
    ) : null;

  const aria = (k: keyof FormState) => ({
    'aria-invalid': errors[k] ? true : undefined,
    'aria-describedby': errors[k] ? `enq-${k}-error` : undefined,
  });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const hasCart = cartItems.length > 0;
    const found = validate(form, hasCart);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setStatus('idle');
      const first = Object.keys(found)[0];
      document.getElementById(first === 'consent' ? 'enq-consent' : `enq-${first}`)?.focus();
      return;
    }

    // Lightweight client-side cooldown for repeated clicks. The database also
    // deduplicates identical retries.
    const now = Date.now();
    if (now - lastSubmitRef.current < 10000) {
      setStatus('error');
      setErrorText('Please wait a few seconds before submitting again.');
      return;
    }
    lastSubmitRef.current = now;

    // A real visitor never fills this hidden field. Read the DOM value so a bot
    // that fills inputs without firing React events is still caught.
    const honeypotValue = String(new FormData(e.currentTarget as HTMLFormElement).get('hp_field') ?? '');
    if (honeypotValue.trim()) {
      setStatus('error');
      setErrorText('The enquiry could not be sent. Please try again.');
      return;
    }

    const message = buildMessage(form, cartItems, verifiedEstimate.verifiedTotalNgn);
    setLastMessage(message);

    const payloadItems: EnquiryItemPayload[] = cartItems.map((item) => ({
      productId: item.productId,
      slug: item.slug,
      name: item.name,
      categoryName: item.categoryName,
      quantity: item.quantity,
      sku: item.sku,
      brand: item.brand,
      modelNumber: item.modelNumber,
      pricingStatus: item.pricingStatus,
      priceNgn: item.priceNgn,
    }));

    const interestSummary = hasCart
      ? cartItems.map((i) => `${i.name} (x${i.quantity})`).join(', ')
      : form.interest.trim();

    // Open the WhatsApp tab inside the click handler so the browser does not
    // block it once the asynchronous save completes. It is navigated only after
    // Supabase confirms the enquiry was stored.
    const popup = window.open('', '_blank');

    setStatus('sending');
    setErrorText('');
    const result = await submitEnquiryToHycotex({
      name: form.name.trim(),
      company: form.company.trim() || undefined,
      email: form.email.trim(),
      phone: form.phone.trim(),
      state: form.state,
      deliveryLocation: form.deliveryLocation.trim(),
      interest: interestSummary,
      details: form.details.trim(),
      items: payloadItems.length > 0 ? payloadItems : undefined,
      estimatedVerifiedTotalNgn:
        verifiedEstimate.hasPricedItems ? verifiedEstimate.verifiedTotalNgn : undefined,
      source,
    });

    if (result.saved) {
      const reference = result.reference || '';
      const href = enquiryWhatsAppLink({
        reference,
        name: form.name,
        phone: form.phone,
        email: form.email,
        location: [form.deliveryLocation, form.state].filter(Boolean).join(', '),
        interest: hasCart ? undefined : form.interest,
        items: cartItems.map((item) => ({
          name: item.name,
          quantity: item.quantity,
          categoryName: item.categoryName,
        })),
        details: form.details,
        sourceLabel: 'order / quotation request',
      });

      setStatus('success');
      setEmailStatus(result.emailStatus);
      setSubmittedId(result.id);
      setSubmittedReference(reference || null);
      setSavedWhatsAppHref(href);
      setForm((f) => ({ ...f, details: '', consent: false }));
      if (popup) popup.location.href = href;
    } else {
      popup?.close();
      lastSubmitRef.current = 0;
      setStatus('error');
      setErrorText(result.error || 'The enquiry could not be saved. Please try again or use WhatsApp.');
    }
  };

  const reset = () => {
    setForm({
      name: '',
      company: '',
      email: '',
      phone: '',
      state: '',
      deliveryLocation: '',
      interest: presetInterest,
      quantity: '1',
      details: '',
      consent: false,
    });
    setErrors({});
    setStatus('idle');
    setErrorText('');
    setEmailStatus(null);
    setSubmittedId(null);
    setSubmittedReference(null);
    setSavedWhatsAppHref('');
    lastSubmitRef.current = 0;
  };

  if (status === 'success') {
    return (
      <div className="rounded-sm border border-teal-500/30 bg-teal-50 p-7 sm:p-9" role="status" aria-live="polite">
        <CheckCircle2 className="h-9 w-9 text-teal-600" aria-hidden="true" />
        <h3 className="mt-4 font-display text-2xl font-bold text-graphite-950">Enquiry recorded.</h3>
        <p className="mt-2 max-w-md text-charcoal-600">
          Thank you. Your request has been saved to the HYCOTEX enquiry system and the team can now see it. If a
          WhatsApp tab opened, press Send to deliver a copy. We will confirm final pricing, availability, and delivery
          details using the contact details you provided.
        </p>

        <div className="mt-5 rounded-sm border border-charcoal-200 bg-white p-4 text-xs leading-relaxed">
          <p className="font-semibold text-graphite-950">
            {emailStatus === 'sent' && 'A notification email was sent to the HYCOTEX team.'}
            {emailStatus === 'failed' &&
              'Your enquiry was saved, but the notification email could not be delivered. It is still visible to the team in the admin dashboard.'}
            {emailStatus === 'not_configured' &&
              'Your enquiry was saved. Email notification is not configured on this deployment, so the team will see it in the admin dashboard.'}
            {!emailStatus && 'Your enquiry was saved for the HYCOTEX team.'}
          </p>
          {submittedReference && (
            <p className="mt-1 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-charcoal-600">
              Reference: {submittedReference}
            </p>
          )}
          {submittedId && !submittedReference && (
            <p className="mt-1 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-charcoal-600">
              Saved record: {submittedId.slice(0, 8)}
            </p>
          )}
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Button href={savedWhatsAppHref || whatsappLink(lastMessage)} variant="primary">
            <MessageCircle className="h-4 w-4" aria-hidden="true" /> Open WhatsApp with this enquiry
          </Button>
          <Button
            href={`mailto:${siteConfig.contact.email}?subject=${encodeURIComponent(
              submittedReference ? `HYCOTEX enquiry ${submittedReference}` : 'HYCOTEX enquiry',
            )}&body=${encodeURIComponent(
              `${submittedReference ? `Reference: ${submittedReference}\n\n` : ''}${lastMessage}`,
            )}`}
            variant="outline"
          >
            <Mail className="h-4 w-4" aria-hidden="true" /> Also send by email
          </Button>
          {cartItems.length > 0 && (
            <Button onClick={clearCart} variant="outline">
              Clear selected list
            </Button>
          )}
          <Button onClick={reset} variant="outline">
            Send another enquiry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      {/* Honeypot: visually hidden, never shown to real visitors. */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="enq-hp-field">Company website</label>
        <input id="enq-hp-field" name="hp_field" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {status === 'error' && (
        <div className="rounded-sm border border-red-200 bg-red-50 p-4" role="alert">
          <p className="flex items-start gap-2 text-sm font-semibold text-red-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {errorText || 'The enquiry could not be sent.'}
          </p>
          <p className="mt-1 pl-6 text-xs leading-relaxed text-red-700">
            Your details have not been submitted. You can retry, or{' '}
            <a
              href={whatsappLink(lastMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline"
            >
              send the same enquiry on WhatsApp
            </a>
            .
          </p>
        </div>
      )}

      {/* Selected Products from Enquiry Cart */}
      {cartItems.length > 0 && (
        <div className="rounded-sm border border-teal-500/30 bg-mist-50 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-teal-700">
                Selected Equipment ({cartItems.length})
              </p>
              <p className="mt-0.5 text-xs text-charcoal-600">
                Adjust quantities or remove items before submitting your request.
              </p>
            </div>
            <Link to="/products" className="font-mono text-[0.58rem] uppercase tracking-[0.14em] text-teal-700 hover:underline">
              + Add more equipment
            </Link>
          </div>

          <ul className="mt-4 divide-y divide-charcoal-200 border-y border-charcoal-200 bg-white px-3">
            {cartItems.map((item) => (
              <li key={item.productId} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <div className="min-w-0 flex-1">
                  <p className="font-display font-semibold text-graphite-950">{item.name}</p>
                  <p className="font-mono text-[0.58rem] uppercase tracking-[0.12em] text-charcoal-600">
                    {item.categoryName}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="inline-flex items-center rounded-sm border border-charcoal-200 bg-mist-50">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      aria-label={`Decrease ${item.name} quantity`}
                      className="inline-flex h-7 w-7 items-center justify-center text-charcoal-600 hover:text-graphite-950"
                    >
                      <Minus className="h-3 w-3" aria-hidden="true" />
                    </button>
                    <span className="min-w-[1.75rem] text-center font-mono text-xs font-semibold text-graphite-950">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      aria-label={`Increase ${item.name} quantity`}
                      className="inline-flex h-7 w-7 items-center justify-center text-charcoal-600 hover:text-graphite-950"
                    >
                      <Plus className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.productId)}
                    aria-label={`Remove ${item.name}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-sm text-charcoal-500 hover:text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          {verifiedEstimate.hasPricedItems && (
            <p className="mt-3 text-xs font-semibold text-graphite-900">
              Verified items subtotal: {formatNaira(verifiedEstimate.verifiedTotalNgn)}
              {verifiedEstimate.hasQuotedItems ? ' (excluding quotation-only items)' : ''}
            </p>
          )}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="enq-name" className="mb-1.5 block text-sm font-semibold text-graphite-900">
            Full name <span className="text-ember-600">*</span>
          </label>
          <input
            id="enq-name"
            autoComplete="name"
            value={form.name}
            onChange={set('name')}
            className={fieldClass}
            placeholder="Your full name"
            {...aria('name')}
          />
          {err('name')}
        </div>
        <div>
          <label htmlFor="enq-company" className="mb-1.5 block text-sm font-semibold text-graphite-900">
            Company name <span className="font-normal text-charcoal-600">(optional)</span>
          </label>
          <input
            id="enq-company"
            autoComplete="organization"
            value={form.company}
            onChange={set('company')}
            className={fieldClass}
            placeholder="Company or organisation"
          />
        </div>
        <div>
          <label htmlFor="enq-email" className="mb-1.5 block text-sm font-semibold text-graphite-900">
            Email address <span className="text-ember-600">*</span>
          </label>
          <input
            id="enq-email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={set('email')}
            className={fieldClass}
            placeholder="name@company.com"
            {...aria('email')}
          />
          {err('email')}
        </div>
        <div>
          <label htmlFor="enq-phone" className="mb-1.5 block text-sm font-semibold text-graphite-900">
            Phone / WhatsApp <span className="text-ember-600">*</span>
          </label>
          <input
            id="enq-phone"
            type="tel"
            autoComplete="tel"
            value={form.phone}
            onChange={set('phone')}
            className={fieldClass}
            placeholder="+234 …"
            {...aria('phone')}
          />
          {err('phone')}
        </div>
        <div>
          <label htmlFor="enq-state" className="mb-1.5 block text-sm font-semibold text-graphite-900">
            State in Nigeria <span className="text-ember-600">*</span>
          </label>
          <select
            id="enq-state"
            value={form.state}
            onChange={set('state')}
            className={fieldClass}
            {...aria('state')}
          >
            <option value="">Select Nigerian state</option>
            {NIGERIAN_STATES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
          {err('state')}
        </div>
        <div>
          <label htmlFor="enq-deliveryLocation" className="mb-1.5 block text-sm font-semibold text-graphite-900">
            Delivery location / site <span className="text-ember-600">*</span>
          </label>
          <input
            id="enq-deliveryLocation"
            value={form.deliveryLocation}
            onChange={set('deliveryLocation')}
            className={fieldClass}
            placeholder="e.g. Trans-Amadi, Port Harcourt"
            {...aria('deliveryLocation')}
          />
          {err('deliveryLocation')}
        </div>
      </div>

      {cartItems.length === 0 && (
        <div className="grid gap-5 sm:grid-cols-[1fr_7.5rem]">
          <div>
            <label htmlFor="enq-interest" className="mb-1.5 block text-sm font-semibold text-graphite-900">
              Product or service of interest <span className="text-ember-600">*</span>
            </label>
            <input
              id="enq-interest"
              list="enq-interest-list"
              value={form.interest}
              onChange={set('interest')}
              className={fieldClass}
              placeholder="Select below or type your own"
              {...aria('interest')}
            />
            <datalist id="enq-interest-list">
              <optgroup label="Engineering solutions">
                {options.services.map((s) => (
                  <option key={s} value={s} />
                ))}
              </optgroup>
              <optgroup label="Machinery">
                {options.equipment.map((s) => (
                  <option key={s} value={s} />
                ))}
              </optgroup>
            </datalist>
            {err('interest')}
          </div>
          <div>
            <label htmlFor="enq-quantity" className="mb-1.5 block text-sm font-semibold text-graphite-900">
              Quantity
            </label>
            <input
              id="enq-quantity"
              type="number"
              min={1}
              value={form.quantity}
              onChange={set('quantity')}
              className={fieldClass}
            />
          </div>
        </div>
      )}

      <div>
        <label htmlFor="enq-details" className="mb-1.5 block text-sm font-semibold text-graphite-900">
          Additional requirements <span className="text-ember-600">*</span>
        </label>
        <textarea
          id="enq-details"
          rows={5}
          value={form.details}
          onChange={set('details')}
          className={fieldClass}
          placeholder="Duty point (flow, head, kVA, pressure), fluid, power supply, timeline, or installation requirements…"
          {...aria('details')}
        />
        {err('details')}
      </div>

      <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-charcoal-600">
        <input
          id="enq-consent"
          type="checkbox"
          checked={form.consent}
          onChange={(e) => {
            setForm((f) => ({ ...f, consent: e.target.checked }));
            setErrors((prev) => {
              if (!prev.consent) return prev;
              const next = { ...prev };
              delete next.consent;
              return next;
            });
          }}
          className="mt-0.5 h-4 w-4 shrink-0 rounded-sm border-charcoal-300 accent-[#075DE8]"
          aria-describedby={errors.consent ? 'enq-consent-error' : undefined}
          aria-invalid={errors.consent ? true : undefined}
        />
        <span>
          I confirm that HYCOTEX may contact me about this enquiry. My details will be used only to respond to it.
        </span>
      </label>
      {errors.consent && (
        <p id="enq-consent-error" className="flex items-center gap-1.5 text-xs font-medium text-red-700">
          <AlertCircle className="h-3 w-3" aria-hidden="true" />
          {errors.consent}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg" disabled={status === 'sending'}>
          {status === 'sending' ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Sending…
            </>
          ) : (
            <>
              <Send className="h-4 w-4" aria-hidden="true" />
              Submit order / enquiry
            </>
          )}
        </Button>
        <Button
          href={`mailto:${siteConfig.contact.email}?subject=${encodeURIComponent(
            `HYCOTEX Order / Enquiry${form.interest ? ` — ${form.interest}` : ''}`,
          )}&body=${encodeURIComponent(
            [
              `Name: ${form.name || '(not provided)'}`,
              `Phone: ${form.phone || '(not provided)'}`,
              form.company ? `Company: ${form.company}` : '',
              form.state ? `State: ${form.state}` : '',
              form.deliveryLocation ? `Delivery Location: ${form.deliveryLocation}` : '',
              form.interest ? `Interest: ${form.interest}` : '',
              cartItems.length > 0
                ? `\nSelected Equipment:\n${cartItems.map((i) => `- ${i.name} x ${i.quantity}`).join('\n')}`
                : '',
              form.details ? `\nDetails:\n${form.details}` : '',
            ]
              .filter(Boolean)
              .join('\n'),
          )}`}
          variant="outline"
          size="lg"
        >
          <Mail className="h-4 w-4" aria-hidden="true" />
          Send via Email app
        </Button>
        <p className="max-w-xs text-[0.68rem] leading-relaxed text-charcoal-600">
          Submitting saves your enquiry to our secure system and gives you a reference. WhatsApp then opens with that
          reference so you can send a copy to the team. Where email notification is configured, the team is also
          notified automatically; otherwise the saved enquiry is visible in the admin dashboard. Final pricing and
          availability are confirmed before order acceptance.
        </p>
      </div>

      <p className="border-t border-charcoal-100 pt-4 text-[0.68rem] leading-relaxed text-charcoal-600">
        Prefer to speak directly? Call{' '}
        <a href={siteConfig.contact.phoneHref} className="font-semibold text-teal-700 hover:underline">
          {siteConfig.contact.phoneDisplay}
        </a>{' '}
        or message us on WhatsApp.
      </p>
    </form>
  );
}

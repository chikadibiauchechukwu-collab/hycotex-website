import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Mail,
  MessageCircle,
  Minus,
  Package,
  Phone,
  Plus,
  Trash2,
} from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { PageHero } from '@/components/ui/PageHero';
import { Button } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { useEnquiryCart } from '@/context/EnquiryCartContext';
import { listMarketplaceProducts } from '@/services/marketplaceRepository';
import { siteConfig } from '@/config/site';
import { resolvePricing } from '@/lib/pricing';
import { formatNaira } from '@/lib/format';
import { enquiryWhatsAppLink, whatsappLink } from '@/lib/whatsapp';
import { submitEnquiryToHycotex } from '@/services/enquirySubmission';
import type { EnquirySubmissionResult } from '@/services/enquirySubmission';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

type ContactMethod = 'WhatsApp' | 'Email' | 'Phone call';
type SubmissionChannel = 'whatsapp' | 'email';

interface EnquiryDraft {
  fullName: string;
  email: string;
  phone: string;
  deliveryLocation: string;
  companyName: string;
  companyWebsite: string;
  preferredContact: ContactMethod;
  additionalRequirements: string;
}

const DRAFT_STORAGE_KEY = 'hycotex_enquiry_draft_v1';

const EMPTY_DRAFT: EnquiryDraft = {
  fullName: '',
  email: '',
  phone: '',
  deliveryLocation: '',
  companyName: '',
  companyWebsite: '',
  preferredContact: 'WhatsApp',
  additionalRequirements: '',
};

function loadDraft(): EnquiryDraft {
  if (typeof window === 'undefined') return EMPTY_DRAFT;
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return EMPTY_DRAFT;
    const parsed = JSON.parse(raw) as Partial<EnquiryDraft>;
    return {
      fullName: typeof parsed.fullName === 'string' ? parsed.fullName : '',
      email: typeof parsed.email === 'string' ? parsed.email : '',
      phone: typeof parsed.phone === 'string' ? parsed.phone : '',
      deliveryLocation: typeof parsed.deliveryLocation === 'string' ? parsed.deliveryLocation : '',
      companyName: typeof parsed.companyName === 'string' ? parsed.companyName : '',
      companyWebsite: typeof parsed.companyWebsite === 'string' ? parsed.companyWebsite : '',
      preferredContact:
        parsed.preferredContact === 'Email' ||
        parsed.preferredContact === 'Phone call' ||
        parsed.preferredContact === 'WhatsApp'
          ? parsed.preferredContact
          : 'WhatsApp',
      additionalRequirements:
        typeof parsed.additionalRequirements === 'string' ? parsed.additionalRequirements : '',
    };
  } catch {
    return EMPTY_DRAFT;
  }
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

/**
 * Accepts Nigerian formats (080..., 234..., +234...) and valid international
 * phone numbers (7–15 digits after stripping spaces, dashes, and parentheses).
 */
function isValidPhone(value: string): boolean {
  const digits = value.replace(/[\s\-().+]/g, '');
  return /^\d{7,15}$/.test(digits);
}

const inputCls =
  'mt-1.5 w-full rounded-sm border border-white/15 bg-graphite-950 px-3.5 py-2.5 text-sm text-white placeholder:text-charcoal-500 transition-colors focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-400/20';

const labelCls = 'block font-mono text-[0.6rem] uppercase tracking-[0.16em] text-charcoal-300';

export default function Enquiry() {
  useDocumentTitle(
    'Product Enquiry & Order Submission',
    'Review your selected industrial equipment and save a quotation enquiry to HYCOTEX Nigeria Limited. WhatsApp and email copies remain available.',
  );

  const reduceMotion = useReducedMotion();
  const { items, totalUnits, verifiedEstimate, updateQuantity, removeItem, clearCart } = useEnquiryCart();
  const [draft, setDraft] = useState<EnquiryDraft>(loadDraft);
  const [errors, setErrors] = useState<Partial<Record<keyof EnquiryDraft | 'items', string>>>({});
  const [submittedChannel, setSubmittedChannel] = useState<SubmissionChannel | null>(null);
  const [submittedResult, setSubmittedResult] = useState<EnquirySubmissionResult | null>(null);
  const [submitError, setSubmitError] = useState('');
  const [isOpeningChannel, setIsOpeningChannel] = useState(false);
  const [savedWhatsAppHref, setSavedWhatsAppHref] = useState('');
  const lastSubmitRef = useRef(0);

  const catalogueMap = useMemo(() => {
    const map = new Map<string, ReturnType<typeof listMarketplaceProducts>[number]>();
    for (const product of listMarketplaceProducts()) {
      map.set(product.id, product);
    }
    return map;
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // Ignore storage quota errors
    }
  }, [draft]);

  const setField = <K extends keyof EnquiryDraft>(key: K, value: EnquiryDraft[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const validate = (): boolean => {
    const next: Partial<Record<keyof EnquiryDraft | 'items', string>> = {};
    if (!draft.fullName.trim()) {
      next.fullName = 'Please enter your full name.';
    }
    if (!draft.email.trim()) {
      next.email = 'Please enter your email address.';
    } else if (!isValidEmail(draft.email)) {
      next.email = 'Please enter a valid email address (e.g. name@company.com).';
    }
    if (!draft.phone.trim()) {
      next.phone = 'Please enter your phone or WhatsApp number.';
    } else if (!isValidPhone(draft.phone)) {
      next.phone = 'Enter a valid Nigerian or international phone number (7–15 digits).';
    }
    if (!draft.deliveryLocation.trim()) {
      next.deliveryLocation = 'Please enter your delivery city and state.';
    }
    if (items.length === 0) {
      next.items = 'Please select at least one equipment item from the catalogue before submitting.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const formattedMessage = useMemo(() => {
    const equipmentLines = items.map((item, idx) => {
      const product = catalogueMap.get(item.productId);
      const specs =
        product?.specifications
          ?.slice(0, 3)
          .map((s) => `${s.label}: ${s.value}`)
          .join(', ') ?? '';
      return [
        `${idx + 1}. ${item.name}`,
        `   Category: ${item.categoryName}`,
        `   Quantity: ${item.quantity}`,
        specs ? `   Specifications: ${specs}` : '',
      ]
        .filter(Boolean)
        .join('\n');
    });

    return [
      'HYCOTEX NIGERIA LIMITED — PRODUCT ENQUIRY',
      '',
      'Customer details:',
      `- Full name: ${draft.fullName.trim()}`,
      draft.companyName.trim() ? `- Company: ${draft.companyName.trim()}` : '',
      draft.companyWebsite.trim() ? `- Website: ${draft.companyWebsite.trim()}` : '',
      `- Email: ${draft.email.trim()}`,
      `- Phone / WhatsApp: ${draft.phone.trim()}`,
      `- Delivery location: ${draft.deliveryLocation.trim()}`,
      `- Preferred contact method: ${draft.preferredContact}`,
      '',
      'Requested equipment:',
      ...(equipmentLines.length > 0 ? equipmentLines : ['- None selected']),
      '',
      'Additional requirements:',
      draft.additionalRequirements.trim() || 'None specified.',
    ]
      .filter((line) => line !== '')
      .join('\n');
  }, [items, catalogueMap, draft]);

  const whatsappHref = useMemo(() => whatsappLink(formattedMessage), [formattedMessage]);

  const mailtoHref = useMemo(() => {
    const subject = encodeURIComponent(
      `HYCOTEX Product Enquiry — ${draft.fullName.trim() || 'Customer'} (${totalUnits} unit${totalUnits === 1 ? '' : 's'})`,
    );
    const body = encodeURIComponent(formattedMessage);
    return `mailto:${siteConfig.contact.email}?subject=${subject}&body=${body}`;
  }, [draft.fullName, totalUnits, formattedMessage]);

  // Once the enquiry is saved, carry its reference into the optional email copy.
  const successMailtoHref = submittedResult?.reference
    ? `mailto:${siteConfig.contact.email}?subject=${encodeURIComponent(
        `HYCOTEX Product Enquiry ${submittedResult.reference}`,
      )}&body=${encodeURIComponent(`Reference: ${submittedResult.reference}\n\n${formattedMessage}`)}`
    : mailtoHref;

  const handleChannelSubmit = async (channel: SubmissionChannel, e?: FormEvent) => {
    e?.preventDefault();
    if (isOpeningChannel) return;
    if (!validate()) return;

    const now = Date.now();
    if (now - lastSubmitRef.current < 10000) {
      setSubmitError('Please wait a few seconds before submitting again.');
      return;
    }
    lastSubmitRef.current = now;

    const formEl = document.getElementById('enq-form') as HTMLFormElement | null;
    const honeypotValue = formEl ? String(new FormData(formEl).get('hp_field') ?? '') : '';
    if (honeypotValue.trim()) {
      setSubmitError('The enquiry could not be sent. Please try again.');
      return;
    }

    setIsOpeningChannel(true);
    setSubmitError('');

    // Open the WhatsApp window inside the click handler so browsers do not
    // treat it as a blocked popup after the save request completes.
    const popup = channel === 'whatsapp' ? window.open('', '_blank') : null;

    const result = await submitEnquiryToHycotex({
      name: draft.fullName.trim(),
      email: draft.email.trim(),
      phone: draft.phone.trim(),
      company: draft.companyName.trim() || undefined,
      state: '',
      deliveryLocation: draft.deliveryLocation.trim(),
      interest: items.map((item) => `${item.name} (x${item.quantity})`).join(', ') || 'Equipment enquiry',
      details:
        [
          draft.additionalRequirements.trim(),
          draft.companyWebsite.trim() ? `Company website: ${draft.companyWebsite.trim()}` : '',
        ]
          .filter(Boolean)
          .join('\n\n') || 'See selected equipment and delivery location.',
      preferredContact: draft.preferredContact,
      items: items.map((item) => ({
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
      })),
      source: 'product-enquiry',
    });

    if (!result.saved) {
      popup?.close();
      lastSubmitRef.current = 0;
      setSubmitError(result.error || 'The enquiry could not be saved. Please try again.');
      setIsOpeningChannel(false);
      return;
    }

    setSubmittedResult(result);

    const reference = result.reference || '';
    const savedWhatsApp = enquiryWhatsAppLink({
      reference,
      name: draft.fullName,
      phone: draft.phone,
      email: draft.email,
      location: draft.deliveryLocation,
      details: draft.additionalRequirements,
      items: items.map((item) => ({
        name: item.name,
        quantity: item.quantity,
        categoryName: item.categoryName,
      })),
      sourceLabel: 'product enquiry',
    });
    setSavedWhatsAppHref(savedWhatsApp);

    if (channel === 'whatsapp' && popup) {
      popup.location.href = savedWhatsApp;
    }

    setSubmittedChannel(channel);
    setIsOpeningChannel(false);
  };

  return (
    <>
      <PageHero
        eyebrow="Product enquiry & quotation"
        title="SUBMIT YOUR EQUIPMENT ENQUIRY."
        index="05"
        intro="Review your selected industrial equipment, confirm your delivery location, and save your enquiry to HYCOTEX Nigeria Limited. You can then open WhatsApp or your own email app to send a copy."
      >
        <div className="flex flex-wrap gap-3">
          <Button to="/products" variant="outlineLight" size="lg">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Return to catalogue
          </Button>
          <Button href={siteConfig.contact.phoneHref} size="lg">
            <Phone className="h-4 w-4" aria-hidden="true" />
            Call {siteConfig.contact.phoneDisplay}
          </Button>
        </div>
      </PageHero>

      <section className="on-dark relative overflow-hidden border-t border-white/10 bg-graphite-950 py-14 text-white sm:py-20">
        <div className="pointer-events-none absolute inset-0 bg-blueprint opacity-35" aria-hidden="true" />
        <Container className="relative">
          {submittedChannel ? (
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="mx-auto max-w-3xl rounded-sm border border-teal-400/30 bg-graphite-900/95 p-6 shadow-deep sm:p-10"
              role="status"
              aria-live="polite"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-sm border border-teal-400/30 bg-teal-500/15 text-teal-300">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-teal-300">
                    {submittedChannel === 'whatsapp' ? 'Recorded · WhatsApp prepared' : 'Recorded · email option ready'}
                  </p>
                  <h2 className="mt-1.5 font-display text-2xl font-bold !text-white sm:text-3xl">
                    Your enquiry has been recorded.
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal-300">
                    {submittedChannel === 'whatsapp'
                      ? 'Your details are stored in the HYCOTEX enquiry system. If your WhatsApp chat opened, press Send to deliver a copy to the engineering team.'
                      : 'Your details are stored in the HYCOTEX enquiry system. Use the button below to open your email app if you also want to send a copy; opening it does not automatically send the message.'}
                  </p>

                  <div className="mt-4 rounded-sm border border-white/10 bg-graphite-950/70 p-3.5 text-xs leading-relaxed text-charcoal-300">
                    <p className="font-semibold text-white">
                      {submittedResult?.emailStatus === 'sent' && 'Notification email sent to the HYCOTEX team.'}
                      {submittedResult?.emailStatus === 'failed' &&
                        'Notification email failed. Your enquiry is still saved and visible in the admin dashboard.'}
                      {submittedResult?.emailStatus === 'not_configured' &&
                        'Email notification is not configured on this deployment. Your enquiry is saved and visible in the admin dashboard.'}
                      {!submittedResult?.emailStatus && 'Your enquiry is saved for the HYCOTEX team.'}
                    </p>
                    {submittedResult?.reference && (
                      <p className="mt-1 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-charcoal-300">
                        Reference: {submittedResult.reference}
                      </p>
                    )}
                    {submittedResult?.id && !submittedResult?.reference && (
                      <p className="mt-1 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-charcoal-300">
                        Saved record: {submittedResult.id.slice(0, 8)}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-6 rounded-sm border border-white/10 bg-graphite-950/90 p-4 sm:p-5">
                <p className="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-charcoal-400">
                  Selected Equipment ({items.length} {items.length === 1 ? 'item' : 'items'} · {totalUnits} total{' '}
                  {totalUnits === 1 ? 'unit' : 'units'})
                </p>
                <ul className="mt-3 divide-y divide-white/10">
                  {items.map((item) => (
                    <li key={item.productId} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-white">{item.name}</p>
                        <p className="text-xs text-charcoal-400">{item.categoryName}</p>
                      </div>
                      <span className="shrink-0 font-mono text-xs text-teal-300">Qty: {item.quantity}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 rounded-sm border border-white/10 bg-graphite-950/60 p-4 text-xs leading-relaxed text-charcoal-300">
                <p className="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-teal-300">What happens next</p>
                <p className="mt-1.5">
                  The technical team can already see your saved enquiry. They will confirm current pricing, availability,
                  and lead time for {draft.deliveryLocation || 'your location'}, and respond via{' '}
                  {draft.preferredContact}.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Button
                  href={submittedChannel === 'whatsapp' ? savedWhatsAppHref || whatsappHref : successMailtoHref}
                  variant="primary"
                  size="lg"
                >
                  {submittedChannel === 'whatsapp' ? (
                    <>
                      <MessageCircle className="h-4 w-4" aria-hidden="true" /> Open WhatsApp again
                    </>
                  ) : (
                    <>
                      <Mail className="h-4 w-4" aria-hidden="true" /> Open Email app
                    </>
                  )}
                </Button>
                {submittedChannel === 'email' && savedWhatsAppHref && (
                  <Button href={savedWhatsAppHref} variant="outlineLight" size="lg">
                    <MessageCircle className="h-4 w-4" aria-hidden="true" /> Open WhatsApp
                  </Button>
                )}
                <Button to="/products" variant="outlineLight" size="lg">
                  Return to catalogue
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedChannel(null);
                    setSubmittedResult(null);
                    setSubmitError('');
                    setSavedWhatsAppHref('');
                    lastSubmitRef.current = 0;
                  }}
                  className="px-3 py-2 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-charcoal-400 transition-colors hover:text-white"
                >
                  Edit details
                </button>
              </div>
            </motion.div>
          ) : (
            <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-start lg:gap-12">
              {/* LEFT COLUMN: Customer & Delivery Enquiry Form */}
              <Reveal>
                <form
                  id="enq-form"
                  onSubmit={(e) => handleChannelSubmit('whatsapp', e)}
                  noValidate
                  className="rounded-sm border border-white/10 bg-graphite-900/90 p-6 shadow-deep backdrop-blur-xl sm:p-8"
                >
                  {/* Honeypot: visually hidden, never shown to real visitors. */}
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="enq-hp-field">Company website</label>
                    <input id="enq-hp-field" name="hp_field" type="text" tabIndex={-1} autoComplete="off" />
                  </div>

                  <div className="border-b border-white/10 pb-5">
                    <p className="font-mono text-[0.58rem] uppercase tracking-[0.22em] text-teal-300">
                      Customer &amp; Delivery Details
                    </p>
                    <h2 className="mt-2 font-display text-2xl font-bold !text-white">
                      Tell us where to send your quotation.
                    </h2>
                    <p className="mt-1.5 text-sm text-charcoal-300">
                      Fields marked with <span className="text-ember-400">*</span> are required. Your draft is saved
                      locally in your browser.
                    </p>
                  </div>

                  {submitError && (
                    <div className="mt-5 rounded-sm border border-ember-400/40 bg-ember-500/10 p-4 text-sm text-ember-200" role="alert">
                      <p className="flex items-start gap-2 font-semibold">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-ember-400" aria-hidden="true" />
                        Your enquiry was not saved: {submitError}
                      </p>
                      <p className="mt-2 pl-6 text-xs leading-relaxed">
                        You can try again, or send the same details directly:{' '}
                        <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
                          WhatsApp
                        </a>{' '}
                        ·{' '}
                        <a href={mailtoHref} className="font-semibold underline">
                          Email
                        </a>
                        .
                      </p>
                    </div>
                  )}

                  {errors.items && (
                    <div className="mt-5 rounded-sm border border-ember-400/40 bg-ember-500/10 p-4 text-sm text-ember-200" role="alert">
                      <p className="flex items-start gap-2 font-semibold">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-ember-400" aria-hidden="true" />
                        {errors.items}
                      </p>
                    </div>
                  )}

                  <div className="mt-6 grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="enq-fullname" className={labelCls}>
                        Full name <span className="text-ember-400">*</span>
                      </label>
                      <input
                        id="enq-fullname"
                        type="text"
                        required
                        autoComplete="name"
                        value={draft.fullName}
                        onChange={(e) => setField('fullName', e.target.value)}
                        placeholder="e.g. Chinedu Okafor"
                        aria-invalid={Boolean(errors.fullName)}
                        aria-describedby={errors.fullName ? 'enq-fullname-err' : undefined}
                        className={inputCls}
                      />
                      {errors.fullName && (
                        <p id="enq-fullname-err" className="mt-1.5 text-xs text-ember-300">
                          {errors.fullName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="enq-email" className={labelCls}>
                        Email address <span className="text-ember-400">*</span>
                      </label>
                      <input
                        id="enq-email"
                        type="email"
                        required
                        autoComplete="email"
                        value={draft.email}
                        onChange={(e) => setField('email', e.target.value)}
                        placeholder="name@company.com"
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'enq-email-err' : undefined}
                        className={inputCls}
                      />
                      {errors.email && (
                        <p id="enq-email-err" className="mt-1.5 text-xs text-ember-300">
                          {errors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="enq-phone" className={labelCls}>
                        Phone / WhatsApp number <span className="text-ember-400">*</span>
                      </label>
                      <input
                        id="enq-phone"
                        type="tel"
                        required
                        autoComplete="tel"
                        value={draft.phone}
                        onChange={(e) => setField('phone', e.target.value)}
                        placeholder="+234 803 000 0000"
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={errors.phone ? 'enq-phone-err' : undefined}
                        className={inputCls}
                      />
                      {errors.phone && (
                        <p id="enq-phone-err" className="mt-1.5 text-xs text-ember-300">
                          {errors.phone}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="enq-location" className={labelCls}>
                        Delivery location (city &amp; state) <span className="text-ember-400">*</span>
                      </label>
                      <input
                        id="enq-location"
                        type="text"
                        required
                        value={draft.deliveryLocation}
                        onChange={(e) => setField('deliveryLocation', e.target.value)}
                        placeholder="e.g. Port Harcourt, Rivers State"
                        aria-invalid={Boolean(errors.deliveryLocation)}
                        aria-describedby={errors.deliveryLocation ? 'enq-location-err' : undefined}
                        className={inputCls}
                      />
                      {errors.deliveryLocation && (
                        <p id="enq-location-err" className="mt-1.5 text-xs text-ember-300">
                          {errors.deliveryLocation}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="enq-company" className={labelCls}>
                        Company name (optional)
                      </label>
                      <input
                        id="enq-company"
                        type="text"
                        autoComplete="organization"
                        value={draft.companyName}
                        onChange={(e) => setField('companyName', e.target.value)}
                        placeholder="Your organisation"
                        className={inputCls}
                      />
                    </div>

                    <div>
                      <label htmlFor="enq-website" className={labelCls}>
                        Company website (optional)
                      </label>
                      <input
                        id="enq-website"
                        type="url"
                        autoComplete="url"
                        value={draft.companyWebsite}
                        onChange={(e) => setField('companyWebsite', e.target.value)}
                        placeholder="https://example.com"
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div className="mt-5">
                    <span className={labelCls}>Preferred contact method</span>
                    <div className="mt-2 grid grid-cols-3 gap-2.5" role="radiogroup" aria-label="Preferred contact method">
                      {(['WhatsApp', 'Email', 'Phone call'] as const).map((method) => {
                        const active = draft.preferredContact === method;
                        return (
                          <button
                            key={method}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => setField('preferredContact', method)}
                            className={`rounded-sm border px-3 py-2.5 text-xs font-semibold transition-colors ${
                              active
                                ? 'border-teal-400 bg-teal-500/20 text-white'
                                : 'border-white/15 bg-graphite-950 text-charcoal-300 hover:border-white/30 hover:text-white'
                            }`}
                          >
                            {method}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-5">
                    <label htmlFor="enq-notes" className={labelCls}>
                      Additional requirements (optional)
                    </label>
                    <textarea
                      id="enq-notes"
                      rows={4}
                      value={draft.additionalRequirements}
                      onChange={(e) => setField('additionalRequirements', e.target.value)}
                      placeholder="Duty conditions, flow/head/kVA requirements, required delivery timeline, or site notes…"
                      className={inputCls}
                    />
                  </div>

                  <div className="mt-7 border-t border-white/10 pt-6">
                    <p className="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-charcoal-400">
                      Choose submission channel
                    </p>
                    <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                      <Button type="submit" size="lg" disabled={isOpeningChannel} className="flex-1">
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        Save &amp; open WhatsApp
                      </Button>
                      <Button
                        type="button"
                        variant="outlineLight"
                        size="lg"
                        disabled={isOpeningChannel}
                        onClick={() => handleChannelSubmit('email')}
                        className="flex-1"
                      >
                        <Mail className="h-4 w-4" aria-hidden="true" />
                        Save &amp; email a copy
                      </Button>
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-charcoal-400">
                      Submitting saves your complete equipment list and contact details to the HYCOTEX enquiry
                      system first. It then opens WhatsApp or your default email client so you can send a copy. No
                      payment is taken online.
                    </p>
                  </div>
                </form>
              </Reveal>

              {/* RIGHT COLUMN: Selected Product Summary */}
              <Reveal delay={0.08}>
                <aside className="rounded-sm border border-white/10 bg-graphite-900/90 p-6 shadow-deep backdrop-blur-xl sm:p-7">
                  <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <div>
                      <p className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-teal-300">
                        Enquiry Summary
                      </p>
                      <h2 className="mt-1 font-display text-xl font-bold !text-white">
                        Selected Equipment ({totalUnits})
                      </h2>
                    </div>
                    <Link
                      to="/products"
                      className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 px-3 py-1.5 font-mono text-[0.58rem] uppercase tracking-[0.14em] text-teal-300 transition-colors hover:border-teal-400 hover:text-white"
                    >
                      Edit enquiry
                    </Link>
                  </div>

                  {items.length === 0 ? (
                    <div className="py-10 text-center">
                      <ClipboardList className="mx-auto h-9 w-9 text-charcoal-400" aria-hidden="true" />
                      <p className="mt-3 font-display text-base font-bold !text-white">
                        No equipment selected yet
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-charcoal-400">
                        Browse the HYCOTEX machinery catalogue and add pumps, motors, generators, or spare parts to
                        your enquiry.
                      </p>
                      <Button to="/products" size="sm" className="mt-5">
                        <Package className="h-4 w-4" aria-hidden="true" />
                        Browse catalogue
                      </Button>
                    </div>
                  ) : (
                    <>
                      <ul className="mt-4 space-y-3">
                        {items.map((item) => {
                          const product = catalogueMap.get(item.productId);
                          const pricing = product ? resolvePricing(product) : { kind: 'request_price' as const };
                          const specs = product?.specifications?.slice(0, 2) ?? [];
                          return (
                            <li
                              key={item.productId}
                              className="rounded-sm border border-white/10 bg-graphite-950/80 p-3.5"
                            >
                              <div className="flex gap-3">
                                <Link
                                  to={`/products/${item.slug}`}
                                  className="h-16 w-20 shrink-0 overflow-hidden rounded-sm border border-white/10 bg-graphite-950"
                                >
                                  <img
                                    src={item.imageUrl}
                                    alt={item.imageAlt}
                                    loading="lazy"
                                    className="h-full w-full object-cover"
                                  />
                                </Link>
                                <div className="min-w-0 flex-1">
                                  <p className="font-mono text-[0.55rem] uppercase tracking-[0.16em] text-teal-300">
                                    {item.categoryName}
                                  </p>
                                  <Link
                                    to={`/products/${item.slug}`}
                                    className="mt-0.5 block truncate font-display text-sm font-bold text-white hover:text-teal-300"
                                  >
                                    {item.name}
                                  </Link>
                                  {specs.length > 0 && (
                                    <p className="mt-1 truncate text-[0.7rem] text-charcoal-400">
                                      {specs.map((s) => `${s.label}: ${s.value}`).join(' · ')}
                                    </p>
                                  )}
                                  <p className="mt-1 font-mono text-xs">
                                    {pricing.kind === 'confirmed' ? (
                                      <span className="text-teal-300">
                                        {formatNaira(pricing.priceNgn)} × {item.quantity}
                                      </span>
                                    ) : (
                                      <span className="text-charcoal-300">Price on quotation</span>
                                    )}
                                  </p>
                                </div>
                              </div>

                              <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5">
                                <div className="inline-flex items-center rounded-sm border border-white/15 bg-graphite-900">
                                  <button
                                    type="button"
                                    onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                                    aria-label={`Decrease quantity of ${item.name}`}
                                    className="inline-flex h-7 w-7 items-center justify-center text-charcoal-300 hover:text-white"
                                  >
                                    <Minus className="h-3 w-3" aria-hidden="true" />
                                  </button>
                                  <span className="min-w-[2rem] text-center font-mono text-xs tabular-nums text-white">
                                    {item.quantity}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                                    aria-label={`Increase quantity of ${item.name}`}
                                    className="inline-flex h-7 w-7 items-center justify-center text-charcoal-300 hover:text-white"
                                  >
                                    <Plus className="h-3 w-3" aria-hidden="true" />
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => removeItem(item.productId)}
                                  className="inline-flex items-center gap-1 font-mono text-[0.58rem] uppercase tracking-[0.14em] text-charcoal-400 transition-colors hover:text-ember-400"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Remove
                                </button>
                              </div>
                            </li>
                          );
                        })}
                      </ul>

                      <div className="mt-5 space-y-2 border-t border-white/10 pt-4 text-xs text-charcoal-300">
                        {verifiedEstimate.hasPricedItems && (
                          <div className="flex items-baseline justify-between text-sm">
                            <span>Verified subtotal</span>
                            <span className="font-display text-base font-bold text-white">
                              {formatNaira(verifiedEstimate.verifiedTotalNgn)}
                            </span>
                          </div>
                        )}
                        <div className="flex items-center justify-between">
                          <span>Quotation status</span>
                          <span className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-teal-300">
                            {verifiedEstimate.hasQuotedItems ? 'Price on quotation' : 'Verified pricing'}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={clearCart}
                          className="pt-1 font-mono text-[0.58rem] uppercase tracking-[0.16em] text-charcoal-400 transition-colors hover:text-ember-400"
                        >
                          Clear all selected items
                        </button>
                      </div>
                    </>
                  )}
                </aside>
              </Reveal>
            </div>
          )}
        </Container>
      </section>
    </>
  );
}

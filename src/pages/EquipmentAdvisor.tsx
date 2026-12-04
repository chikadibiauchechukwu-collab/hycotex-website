import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  ExternalLink,
  GitCompare,
  Loader2,
  Mail,
  MessageCircle,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { PageHero } from '@/components/ui/PageHero';
import { Reveal } from '@/components/ui/Reveal';
import { EquipmentGlyph } from '@/components/catalogue/EquipmentGlyph';
import { allProfiles, loadApprovedProducts } from '@/data/equipment';
import type { EquipmentProfile } from '@/data/equipment';
import { siteConfig } from '@/config/site';
import { enquiryWhatsAppLink, whatsappLink } from '@/lib/whatsapp';
import { submitEnquiryToHycotex } from '@/services/enquirySubmission';
import type { EnquirySubmissionResult } from '@/services/enquirySubmission';
import type { EnquiryItemPayload } from '@/types';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

type AdvisorStep = 'need' | 'application' | 'environment' | 'results';

interface AdvisorState {
  step: AdvisorStep;
  need: string;
  application: string;
  environment: string;
}

function scoreProfile(p: EquipmentProfile, state: AdvisorState): number {
  const hay = `${p.name} ${p.categoryName} ${p.headline} ${p.overview} ${p.applications.join(' ')}`.toLowerCase();
  const terms = `${state.need} ${state.application} ${state.environment}`
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length > 2);
  return terms.reduce((acc, term) => (hay.includes(term) ? acc + 1 : acc), 0);
}

export default function EquipmentAdvisor() {
  useDocumentTitle(
    'AI Product & Equipment Advisor',
    'Discover, compare, and request quotations for industrial equipment sourced by HYCOTEX Nigeria Limited.',
  );

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc'>('newest');
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const approvedProducts = useMemo(() => {
    const list = loadApprovedProducts().filter((p) => {
      const catOk = category === 'All' || p.placedCategory === category || p.category === category;
      if (!catOk) return false;
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return `${p.name} ${p.brand} ${p.model} ${p.description} ${p.supplier}`.toLowerCase().includes(q);
    });
    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    }
    return list;
  }, [search, category, sortBy]);
  const [advisor, setAdvisor] = useState<AdvisorState>({
    step: 'need',
    need: '',
    application: '',
    environment: '',
  });
  const [quoteName, setQuoteName] = useState('');
  const [quoteEmail, setQuoteEmail] = useState('');
  const [quotePhone, setQuotePhone] = useState('');
  const [quoteLocation, setQuoteLocation] = useState('');
  const [quoteQty, setQuoteQty] = useState('1');
  const [quoteNotes, setQuoteNotes] = useState('');
  const [quoteSubmitting, setQuoteSubmitting] = useState(false);
  const [quoteError, setQuoteError] = useState('');
  const [quoteResult, setQuoteResult] = useState<EnquirySubmissionResult | null>(null);
  const [quoteChannel, setQuoteChannel] = useState<'whatsapp' | 'email' | null>(null);
  const [savedWhatsAppHref, setSavedWhatsAppHref] = useState('');
  const lastSubmitRef = useRef(0);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(allProfiles.map((p) => p.categoryName)))],
    [],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allProfiles.filter((p) => {
      const catOk = category === 'All' || p.categoryName === category;
      if (!catOk) return false;
      if (!q) return true;
      return `${p.name} ${p.categoryName} ${p.headline} ${p.overview} ${p.applications.join(' ')}`
        .toLowerCase()
        .includes(q);
    });
  }, [search, category]);

  const comparedProfiles = useMemo(
    () =>
      compareSlugs
        .map((s) => allProfiles.find((p) => p.slug === s))
        .filter((p): p is EquipmentProfile => Boolean(p)),
    [compareSlugs],
  );

  const recommendations = useMemo(() => {
    if (advisor.step !== 'results') return [];
    const ranked = [...allProfiles]
      .map((p) => ({ profile: p, score: scoreProfile(p, advisor) }))
      .sort((a, b) => b.score - a.score);
    const matches = ranked.filter((r) => r.score > 0).slice(0, 3);
    return (matches.length > 0 ? matches : ranked.slice(0, 3)).map((r) => r.profile);
  }, [advisor]);

  const toggleCompare = (slug: string) => {
    setCompareSlugs((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= 3) return [...prev.slice(1), slug];
      return [...prev, slug];
    });
  };

  const selectedNames = comparedProfiles.map((p) => p.name).join(', ') || 'General equipment';

  const quoteQtyNumber = Math.max(1, Math.min(100000, Number(quoteQty) || 1));

  const quoteDetails = [
    advisor.application ? `Application: ${advisor.application}` : '',
    advisor.environment ? `Operating environment / duty: ${advisor.environment}` : '',
    quoteNotes.trim() ? `Notes: ${quoteNotes.trim()}` : '',
    comparedProfiles.length > 0
      ? `Equipment compared: ${comparedProfiles.map((p) => p.name).join(', ')}`
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  const quotationItems: EnquiryItemPayload[] =
    comparedProfiles.length > 0
      ? comparedProfiles.map((p) => ({
          productId: p.slug,
          slug: p.slug,
          name: p.name,
          categoryName: p.categoryName,
          quantity: quoteQtyNumber,
          pricingStatus: 'quotation' as const,
        }))
      : [
          {
            productId: 'advisor-general',
            slug: 'advisor-general',
            name: selectedNames || 'General equipment sourcing',
            categoryName: 'Equipment sourcing',
            quantity: quoteQtyNumber,
            pricingStatus: 'quotation' as const,
          },
        ];

  const buildQuotationText = (reference = '') =>
    [
      `Quotation Request — HYCOTEX Equipment Advisor`,
      reference ? `Reference: ${reference}` : '',
      `Name: ${quoteName || 'Not provided'}`,
      `Email: ${quoteEmail || 'Not provided'}`,
      `Phone / WhatsApp: ${quotePhone || 'Not provided'}`,
      `Delivery location: ${quoteLocation || 'Not provided'}`,
      `Selected Equipment: ${selectedNames}`,
      `Quantity: ${quoteQtyNumber}`,
      advisor.application ? `Intended Application: ${advisor.application}` : '',
      advisor.environment ? `Operating Environment / Duty: ${advisor.environment}` : '',
      quoteNotes ? `Additional Requirements: ${quoteNotes}` : '',
      reference ? 'This enquiry has been recorded in the HYCOTEX enquiry system.' : '',
    ]
      .filter(Boolean)
      .join('\n');

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(quoteEmail.trim());
  const phoneDigits = quotePhone.replace(/\D/g, '');

  const submitQuote = async (channel: 'whatsapp' | 'email') => {
    if (quoteSubmitting) return;
    setQuoteError('');

    if (quoteName.trim().length < 2) {
      setQuoteError('Please enter your full name.');
      return;
    }
    if (!isEmailValid) {
      setQuoteError('Please enter a valid email address.');
      return;
    }
    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      setQuoteError('Please enter a valid phone or WhatsApp number.');
      return;
    }
    if (quoteLocation.trim().length < 3) {
      setQuoteError('Please enter a delivery city or site location.');
      return;
    }

    const now = Date.now();
    if (now - lastSubmitRef.current < 10000) {
      setQuoteError('Please wait a few seconds before submitting again.');
      return;
    }
    lastSubmitRef.current = now;

    const formEl = document.getElementById('advisor-quote-form') as HTMLFormElement | null;
    const honeypotValue = formEl ? String(new FormData(formEl).get('hp_field') ?? '') : '';
    if (honeypotValue.trim()) {
      setQuoteError('The enquiry could not be sent. Please try again.');
      return;
    }

    const popup = channel === 'whatsapp' ? window.open('', '_blank') : null;

    setQuoteSubmitting(true);
    const result = await submitEnquiryToHycotex({
      name: quoteName.trim(),
      email: quoteEmail.trim(),
      phone: quotePhone.trim(),
      state: '',
      deliveryLocation: quoteLocation.trim(),
      interest: selectedNames || 'General equipment sourcing',
      details: quoteDetails || 'Equipment sourcing enquiry from the advisor.',
      preferredContact: channel === 'whatsapp' ? 'WhatsApp' : 'Email',
      items: quotationItems,
      source: 'equipment-advisor',
    });

    if (!result.saved) {
      popup?.close();
      lastSubmitRef.current = 0;
      setQuoteError(result.error || 'The enquiry could not be saved. Please try again or use WhatsApp directly.');
      setQuoteSubmitting(false);
      return;
    }

    const reference = result.reference || '';
    const href = enquiryWhatsAppLink({
      reference,
      name: quoteName,
      phone: quotePhone,
      email: quoteEmail,
      location: quoteLocation,
      details: quoteDetails,
      items: quotationItems.map((item) => ({
        name: item.name,
        quantity: item.quantity,
        categoryName: item.categoryName,
      })),
      sourceLabel: 'equipment quotation request',
    });

    setQuoteResult(result);
    setQuoteChannel(channel);
    setSavedWhatsAppHref(href);
    setQuoteSubmitting(false);
    if (channel === 'whatsapp' && popup) popup.location.href = href;
  };

  const directWhatsAppHref = whatsappLink(buildQuotationText());
  const mailtoHref = `mailto:${siteConfig.contact.email}?subject=${encodeURIComponent(
    `Equipment Quotation Request — ${selectedNames}`,
  )}&body=${encodeURIComponent(buildQuotationText())}`;
  const savedMailtoHref = quoteResult?.reference
    ? `mailto:${siteConfig.contact.email}?subject=${encodeURIComponent(
        `Equipment Quotation Request ${quoteResult.reference} — ${selectedNames}`,
      )}&body=${encodeURIComponent(buildQuotationText(quoteResult.reference))}`
    : mailtoHref;

  return (
    <>
      <PageHero
        eyebrow="Equipment Advisor"
        title="AI PRODUCT & EQUIPMENT ADVISOR."
        index="08"
        intro="Describe your duty, compare verified HYCOTEX equipment families side by side, and prepare a pre-filled quotation request."
      />

      {/* 1. AI Consultant */}
      <section className="border-b border-white/10 bg-graphite-950 py-16">
        <Container>
          <Reveal>
            <div className="rounded-sm border border-teal-400/25 bg-graphite-900/70 p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-sm bg-teal-500/15 text-teal-400">
                    <Bot className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-display text-lg font-bold text-white">
                      Industrial Equipment Consultant
                    </h2>
                    <p className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-charcoal-400">
                      Guided Specification &amp; Matching
                    </p>
                  </div>
                </div>
                {advisor.step !== 'need' && (
                  <button
                    type="button"
                    onClick={() =>
                      setAdvisor({ step: 'need', need: '', application: '', environment: '' })
                    }
                    className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-teal-400 hover:text-white"
                  >
                    Start Over
                  </button>
                )}
              </div>

              {advisor.step === 'need' && (
                <div className="mt-6 space-y-4">
                  <p className="text-sm text-charcoal-200">
                    1. What type of equipment or machinery are you looking for?
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {['Centrifugal pump', 'Generator', 'Electric motor', 'Compressor', 'Valves', 'Site machinery'].map(
                      (preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setAdvisor((s) => ({ ...s, need: preset, step: 'application' }))}
                          className="rounded-sm border border-white/12 bg-white/[0.03] px-3 py-1.5 text-xs text-charcoal-200 transition-colors hover:border-teal-400 hover:text-white"
                        >
                          {preset}
                        </button>
                      ),
                    )}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={advisor.need}
                      onChange={(e) => setAdvisor((s) => ({ ...s, need: e.target.value }))}
                      placeholder="Or describe what you need..."
                      className="min-w-0 flex-1 rounded-sm border border-white/12 bg-graphite-950 px-3.5 py-2.5 text-sm text-white placeholder:text-charcoal-400 focus:border-teal-400 focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={!advisor.need.trim()}
                      onClick={() => setAdvisor((s) => ({ ...s, step: 'application' }))}
                      className="inline-flex items-center gap-1.5 rounded-sm bg-teal-500 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-teal-400 disabled:opacity-40"
                    >
                      Next <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {advisor.step === 'application' && (
                <div className="mt-6 space-y-4">
                  <p className="text-sm text-charcoal-200">
                    2. What is the intended application? (e.g. water transfer, backup power, dewatering, process circulation)
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={advisor.application}
                      onChange={(e) => setAdvisor((s) => ({ ...s, application: e.target.value }))}
                      placeholder="Describe the application..."
                      className="min-w-0 flex-1 rounded-sm border border-white/12 bg-graphite-950 px-3.5 py-2.5 text-sm text-white placeholder:text-charcoal-400 focus:border-teal-400 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setAdvisor((s) => ({ ...s, step: 'environment' }))}
                      className="inline-flex items-center gap-1.5 rounded-sm bg-teal-500 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-teal-400"
                    >
                      Next <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {advisor.step === 'environment' && (
                <div className="mt-6 space-y-4">
                  <p className="text-sm text-charcoal-200">
                    3. Any capacity, power supply, operating environment, or budget notes?
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={advisor.environment}
                      onChange={(e) => setAdvisor((s) => ({ ...s, environment: e.target.value }))}
                      placeholder="e.g. 50 Hz, continuous duty, outdoor site..."
                      className="min-w-0 flex-1 rounded-sm border border-white/12 bg-graphite-950 px-3.5 py-2.5 text-sm text-white placeholder:text-charcoal-400 focus:border-teal-400 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setAdvisor((s) => ({ ...s, step: 'results' }))}
                      className="inline-flex items-center gap-1.5 rounded-sm bg-teal-500 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-teal-400"
                    >
                      <Sparkles className="h-3.5 w-3.5" /> Recommend
                    </button>
                  </div>
                </div>
              )}

              {advisor.step === 'results' && (
                <div className="mt-6 space-y-4">
                  <p className="text-sm text-charcoal-200">
                    Recommended equipment families for <strong className="text-white">{advisor.need}</strong>
                    {advisor.application ? ` (${advisor.application})` : ''}:
                  </p>
                  <div className="grid gap-4 md:grid-cols-3">
                    {recommendations.map((rec) => {
                      const inCompare = compareSlugs.includes(rec.slug);
                      return (
                        <div
                          key={rec.slug}
                          className="flex flex-col justify-between rounded-sm border border-white/10 bg-graphite-950 p-4"
                        >
                          <div>
                            <p className="font-mono text-[0.58rem] uppercase tracking-[0.16em] text-teal-400">
                              {rec.categoryName}
                            </p>
                            <h3 className="mt-1 font-display text-base font-bold text-white">
                              {rec.name}
                            </h3>
                            <p className="mt-2 text-xs leading-relaxed text-charcoal-300">
                              {rec.overview}
                            </p>
                          </div>
                          <div className="mt-4 flex items-center gap-2 pt-3">
                            <button
                              type="button"
                              onClick={() => toggleCompare(rec.slug)}
                              className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-sm border px-2.5 py-1.5 font-mono text-[0.6rem] uppercase tracking-[0.12em] transition-colors ${
                                inCompare
                                  ? 'border-teal-400 bg-teal-500/20 text-teal-300'
                                  : 'border-white/15 text-charcoal-200 hover:border-teal-400'
                              }`}
                            >
                              {inCompare ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                              {inCompare ? 'Compared' : 'Compare'}
                            </button>
                            <Link
                              to={`/products/${rec.slug}`}
                              className="inline-flex items-center gap-1 rounded-sm border border-white/15 px-2.5 py-1.5 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-charcoal-200 hover:border-white/40 hover:text-white"
                            >
                              Details
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </Reveal>
        </Container>
      </section>

      {/* 2. Searchable Catalogue */}
      <section className="bg-mist-50 py-16">
        <Container>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative max-w-md flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-500" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search equipment, applications, or categories..."
                aria-label="Search equipment catalogue"
                className="w-full rounded-sm border border-charcoal-200 bg-white py-2.5 pl-10 pr-4 text-sm text-graphite-950 placeholder:text-charcoal-500 focus:border-teal-500 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-sm px-3 py-1.5 font-mono text-[0.62rem] uppercase tracking-[0.12em] transition-colors ${
                    category === cat
                      ? 'bg-graphite-950 text-white'
                      : 'border border-charcoal-200 bg-white text-charcoal-600 hover:border-teal-500'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => {
              const inCompare = compareSlugs.includes(item.slug);
              return (
                <article
                  key={item.slug}
                  className="flex flex-col justify-between rounded-sm border border-charcoal-200 bg-white p-6 transition-shadow hover:shadow-lift"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <EquipmentGlyph art={item.art} className="h-12 w-12 text-teal-600" />
                      <span className="rounded-sm bg-mist-100 px-2 py-1 font-mono text-[0.58rem] uppercase tracking-[0.14em] text-charcoal-600">
                        Quoted per enquiry
                      </span>
                    </div>
                    <p className="mt-4 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-teal-700">
                      {item.categoryName}
                    </p>
                    <h3 className="mt-1 font-display text-xl font-bold text-graphite-950">
                      {item.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-charcoal-600">{item.overview}</p>
                  </div>

                  <div className="mt-6 flex items-center gap-2 border-t border-charcoal-100 pt-4">
                    <button
                      type="button"
                      onClick={() => toggleCompare(item.slug)}
                      className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-sm border px-3 py-2 font-mono text-[0.62rem] uppercase tracking-[0.12em] transition-colors ${
                        inCompare
                          ? 'border-teal-600 bg-teal-500 text-white'
                          : 'border-charcoal-200 text-graphite-950 hover:border-teal-500'
                      }`}
                    >
                      <GitCompare className="h-3.5 w-3.5" />
                      {inCompare ? 'Selected' : 'Compare'}
                    </button>
                    <Link
                      to={`/products/${item.slug}`}
                      className="inline-flex items-center gap-1 rounded-sm bg-graphite-950 px-3.5 py-2 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-white hover:bg-teal-600"
                    >
                      Specs <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Approved Researched Products (Nigerian Suppliers) */}
          {approvedProducts.length > 0 && (
            <div className="mt-14 border-t border-charcoal-200 pt-10">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-teal-700">
                    Researched &amp; Approved Listings
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold text-graphite-950">
                    Market-Verified Equipment ({approvedProducts.length})
                  </h2>
                </div>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'newest' | 'price_asc' | 'price_desc')}
                  aria-label="Sort researched products"
                  className="rounded-sm border border-charcoal-200 bg-white px-3 py-2 text-xs font-medium text-graphite-950 focus:border-teal-500 focus:outline-none"
                >
                  <option value="newest">Sort: Newest</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
              </div>

              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {approvedProducts.map((prod) => (
                  <article
                    key={prod.id}
                    className="flex flex-col justify-between overflow-hidden rounded-sm border border-charcoal-200 bg-white transition-shadow hover:shadow-lift"
                  >
                    <div>
                      {prod.image ? (
                        <img
                          src={prod.image}
                          alt={prod.name}
                          loading="lazy"
                          className="aspect-[16/10] w-full object-cover bg-mist-100"
                        />
                      ) : (
                        <div className="flex aspect-[16/10] w-full items-center justify-center bg-mist-100 text-charcoal-500">
                          <span className="font-mono text-[0.62rem] uppercase tracking-wider">
                            No supplier image
                          </span>
                        </div>
                      )}
                      <div className="p-5">
                        <p className="font-mono text-[0.58rem] uppercase tracking-[0.16em] text-teal-700">
                          {prod.placedCategory}
                        </p>
                        <h3 className="mt-1 font-display text-lg font-bold text-graphite-950">
                          {prod.name}
                        </h3>
                        {(prod.brand || prod.model) && (
                          <p className="text-xs text-charcoal-600">
                            {[prod.brand, prod.model].filter(Boolean).join(' · ')}
                          </p>
                        )}
                        <p className="mt-2 line-clamp-3 text-sm text-charcoal-600">
                          {prod.description}
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-charcoal-100 bg-mist-50/60 p-5">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-display text-lg font-bold text-graphite-950">
                          {prod.price ? `₦${prod.price.toLocaleString()}` : 'Request a Quote'}
                        </span>
                        <span className="font-mono text-[0.58rem] uppercase tracking-wider text-orange-600">
                          {prod.priceType}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-charcoal-600">
                        {prod.supplier} ({prod.location}) · Verified {prod.lastVerified}
                      </p>
                      {prod.sourceUrl && (
                        <a
                          href={prod.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-flex items-center gap-1 font-mono text-[0.6rem] uppercase tracking-wider text-teal-700 hover:underline"
                        >
                          View Source <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </Container>
      </section>

      {/* 3. Side-by-Side Comparison & 4. Smart Quotation */}
      <section className="border-t border-white/10 bg-graphite-950 py-16 text-white">
        <Container>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-mono text-[0.65rem] uppercase tracking-[0.2em] text-teal-400">
                Side-by-Side Comparison
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
                Compare Selected Equipment ({comparedProfiles.length}/3)
              </h2>
            </div>
            {comparedProfiles.length > 0 && (
              <button
                type="button"
                onClick={() => setCompareSlugs([])}
                className="inline-flex items-center gap-1.5 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-charcoal-400 hover:text-white"
              >
                <Trash2 className="h-3.5 w-3.5" /> Clear All
              </button>
            )}
          </div>

          {comparedProfiles.length > 0 ? (
            <div className="mt-6 overflow-x-auto rounded-sm border border-white/10">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead className="border-b border-white/10 bg-graphite-900">
                  <tr>
                    <th className="p-4 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-charcoal-400">
                      Attribute
                    </th>
                    {comparedProfiles.map((p) => (
                      <th key={p.slug} className="p-4 font-display font-bold text-white">
                        <div className="flex items-center justify-between gap-2">
                          <span>{p.name}</span>
                          <button
                            type="button"
                            onClick={() => toggleCompare(p.slug)}
                            aria-label={`Remove ${p.name}`}
                            className="text-charcoal-400 hover:text-white"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  <tr>
                    <td className="p-4 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-charcoal-400">
                      Category
                    </td>
                    {comparedProfiles.map((p) => (
                      <td key={p.slug} className="p-4 text-charcoal-200">
                        {p.categoryName}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-charcoal-400">
                      Key Applications
                    </td>
                    {comparedProfiles.map((p) => (
                      <td key={p.slug} className="p-4 text-charcoal-300">
                        {p.applications.join(', ')}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-charcoal-400">
                      Specification Variables
                    </td>
                    {comparedProfiles.map((p) => (
                      <td key={p.slug} className="p-4 text-charcoal-300">
                        {p.specificationVariables.join(', ')}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-4 text-sm text-charcoal-400">
              Select up to 3 equipment profiles above to compare their applications and specification variables side by side.
            </p>
          )}

          {/* Smart Quotation Handoff */}
          <div className="mt-12 rounded-sm border border-white/10 bg-graphite-900/60 p-6 sm:p-8">
            <h3 className="font-display text-xl font-bold text-white">
              Request Quotation for Selected Equipment
            </h3>
            <p className="mt-1 text-sm text-charcoal-300">
              Pre-filled with: <span className="font-medium text-teal-300">{selectedNames}</span>
            </p>

            {quoteResult ? (
              <div
                className="mt-6 rounded-sm border border-teal-400/30 bg-teal-500/10 p-5"
                role="status"
                aria-live="polite"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-teal-300" aria-hidden="true" />
                  <div>
                    <p className="font-display text-lg font-bold text-white">Your enquiry has been recorded.</p>
                    <p className="mt-1 text-sm leading-relaxed text-charcoal-300">
                      The HYCOTEX team can see your request.{' '}
                      {quoteChannel === 'whatsapp'
                        ? 'If the WhatsApp tab opened, press Send to deliver a copy; it is not sent automatically.'
                        : 'Use the email button below to send a copy with your reference; it is not sent automatically.'}
                    </p>
                    {quoteResult.reference && (
                      <p className="mt-2 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-teal-300">
                        Reference: {quoteResult.reference}
                      </p>
                    )}
                    <div className="mt-4 flex flex-wrap gap-3">
                      <a
                        href={savedWhatsAppHref || directWhatsAppHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-sm bg-teal-500 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-teal-400"
                      >
                        <MessageCircle className="h-4 w-4" /> Open WhatsApp
                      </a>
                      <a
                        href={savedMailtoHref}
                        className="inline-flex items-center gap-2 rounded-sm border border-white/20 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:border-teal-400"
                      >
                        <Mail className="h-4 w-4" /> Email a copy
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setQuoteResult(null);
                          setQuoteChannel(null);
                          setSavedWhatsAppHref('');
                          setQuoteError('');
                          lastSubmitRef.current = 0;
                        }}
                        className="px-2 font-mono text-[0.6rem] uppercase tracking-[0.14em] text-charcoal-400 transition-colors hover:text-white"
                      >
                        Edit details
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <form
                id="advisor-quote-form"
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  void submitQuote('whatsapp');
                }}
              >
                {/* Honeypot: visually hidden, never shown to real visitors. */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="advisor-hp-field">Company website</label>
                  <input id="advisor-hp-field" name="hp_field" type="text" tabIndex={-1} autoComplete="off" />
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    value={quoteName}
                    onChange={(e) => setQuoteName(e.target.value)}
                    placeholder="Your full name"
                    autoComplete="name"
                    className="rounded-sm border border-white/12 bg-graphite-950 px-3.5 py-2.5 text-sm text-white placeholder:text-charcoal-400 focus:border-teal-400 focus:outline-none"
                  />
                  <input
                    type="email"
                    value={quoteEmail}
                    onChange={(e) => setQuoteEmail(e.target.value)}
                    placeholder="Email address"
                    autoComplete="email"
                    className="rounded-sm border border-white/12 bg-graphite-950 px-3.5 py-2.5 text-sm text-white placeholder:text-charcoal-400 focus:border-teal-400 focus:outline-none"
                  />
                  <input
                    type="tel"
                    value={quotePhone}
                    onChange={(e) => setQuotePhone(e.target.value)}
                    placeholder="Phone / WhatsApp number"
                    autoComplete="tel"
                    className="rounded-sm border border-white/12 bg-graphite-950 px-3.5 py-2.5 text-sm text-white placeholder:text-charcoal-400 focus:border-teal-400 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={quoteLocation}
                    onChange={(e) => setQuoteLocation(e.target.value)}
                    placeholder="Delivery city / site location"
                    className="rounded-sm border border-white/12 bg-graphite-950 px-3.5 py-2.5 text-sm text-white placeholder:text-charcoal-400 focus:border-teal-400 focus:outline-none"
                  />
                  <input
                    type="number"
                    min={1}
                    value={quoteQty}
                    onChange={(e) => setQuoteQty(e.target.value)}
                    placeholder="Quantity (e.g. 1)"
                    className="rounded-sm border border-white/12 bg-graphite-950 px-3.5 py-2.5 text-sm text-white placeholder:text-charcoal-400 focus:border-teal-400 focus:outline-none"
                  />
                </div>
                <textarea
                  rows={3}
                  value={quoteNotes}
                  onChange={(e) => setQuoteNotes(e.target.value)}
                  placeholder="Additional requirements, duty point, or timeline..."
                  className="mt-4 w-full rounded-sm border border-white/12 bg-graphite-950 px-3.5 py-2.5 text-sm text-white placeholder:text-charcoal-400 focus:border-teal-400 focus:outline-none"
                />

                {quoteError && (
                  <div className="mt-4 rounded-sm border border-ember-400/40 bg-ember-500/10 p-3 text-sm text-ember-200" role="alert">
                    <p className="flex items-start gap-2 font-semibold">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-ember-400" aria-hidden="true" />
                      {quoteError}
                    </p>
                  </div>
                )}

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={quoteSubmitting}
                    className="inline-flex items-center gap-2 rounded-sm bg-teal-500 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {quoteSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Saving…
                      </>
                    ) : (
                      <>
                        <MessageCircle className="h-4 w-4" aria-hidden="true" /> Save &amp; open WhatsApp
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={quoteSubmitting}
                    onClick={() => void submitQuote('email')}
                    className="inline-flex items-center gap-2 rounded-sm border border-white/20 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:border-teal-400 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" /> Save &amp; email a copy
                  </button>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-charcoal-400">
                  Submitting saves your request to the HYCOTEX enquiry system first and gives you a reference. WhatsApp
                  or your email app opens afterwards so you can send a copy. You can also{' '}
                  <a
                    href={directWhatsAppHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-teal-300 underline hover:text-white"
                  >
                    message us directly on WhatsApp
                  </a>{' '}
                  without saving.
                </p>
              </form>
            )}
          </div>
        </Container>
      </section>
    </>
  );
}

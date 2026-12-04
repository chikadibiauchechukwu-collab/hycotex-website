import { useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  ClipboardList,
  Filter,
  Layers,
  Search,
  SearchX,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { PageHero } from '@/components/ui/PageHero';
import { Button } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { ProductCard } from '@/components/product/ProductCard';
import { TiltCard } from '@/components/ui/TiltCard';
import { CategoryFilterCard } from '@/components/marketplace/CategoryFilterCard';
import { useEnquiryCart } from '@/context/EnquiryCartContext';
import {
  getCategoryStats,
  listMarketplaceCategories,
  listMarketplaceProducts,
  resolveMarketplaceCategorySlug,
} from '@/services/marketplaceRepository';
import { resolvePricing } from '@/lib/pricing';
import { generalEnquiryLink } from '@/lib/whatsapp';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

type SortOption = 'featured' | 'name_asc' | 'price_asc' | 'price_desc';

const sourcingSteps = [
  { n: '01', title: 'Send the duty', text: 'Tell us the flow, head, fluid, supply, site conditions and timeline — or simply describe the problem.' },
  { n: '02', title: 'We specify', text: 'We identify the equipment type, materials, driver and controls that suit the application, and confirm what is available.' },
  { n: '03', title: 'You receive a quotation', text: 'Price, lead time and scope are confirmed in writing against the actual offered unit — not a placeholder listing.' },
];

export default function Products() {
  useDocumentTitle(
    'Machinery & Equipment Marketplace',
    'Industrial pumps, motors, diesel generators, air compressors, valves, construction machinery and spare parts with HYCOTEX Nigeria Limited.',
  );
  const [params, setParams] = useSearchParams();
  const catalogueRef = useRef<HTMLElement>(null);
  const { totalUnits, openCart } = useEnquiryCart();

  const rawCategory = params.get('category') ?? '';
  const activeCategory = resolveMarketplaceCategorySlug(rawCategory);
  const q = params.get('q') ?? '';
  const sort = (params.get('sort') as SortOption | null) ?? 'featured';

  const categories = useMemo(() => listMarketplaceCategories(), []);
  const allProducts = useMemo(() => listMarketplaceProducts(), []);
  const categoryStats = useMemo(() => getCategoryStats(allProducts), [allProducts]);

  const update = (changes: Record<string, string>) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: true });
  };

  const selectCategory = (slug: string, scrollToGrid = false) => {
    const nextSlug = activeCategory === slug ? '' : slug;
    update({ category: nextSlug });
    if (scrollToGrid && catalogueRef.current) {
      catalogueRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const filteredProducts = useMemo(() => {
    const tokens = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const filtered = allProducts.filter((p) => {
      if (activeCategory && p.categorySlug !== activeCategory) return false;
      if (tokens.length === 0) return true;
      const haystack = [
        p.name,
        p.categoryName ?? '',
        p.brand ?? '',
        p.modelNumber ?? '',
        p.description ?? '',
        p.supplier ?? '',
        ...(p.applications ?? []),
        ...(p.accessories ?? []),
        ...p.specifications.map((s) => `${s.label} ${s.value}`),
      ]
        .join(' ')
        .toLowerCase();
      return tokens.every((token) => haystack.includes(token));
    });

    if (sort === 'name_asc') {
      return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sort === 'price_asc' || sort === 'price_desc') {
      return [...filtered].sort((a, b) => {
        const pa = resolvePricing(a);
        const pb = resolvePricing(b);
        const va = pa.kind === 'confirmed' ? pa.priceNgn : null;
        const vb = pb.kind === 'confirmed' ? pb.priceNgn : null;
        if (va === null && vb === null) return 0;
        if (va === null) return 1;
        if (vb === null) return -1;
        return sort === 'price_asc' ? va - vb : vb - va;
      });
    }
    return filtered;
  }, [allProducts, activeCategory, q, sort]);

  return (
    <>
      <PageHero
        eyebrow="Machinery & equipment marketplace"
        title="ENGINEERING EQUIPMENT. READY FOR YOUR NEXT PROJECT."
        index="04"
        intro="Explore industrial pumps, motors, diesel generators, air compressors, valves, construction machinery, and genuine spare parts. Add equipment to your enquiry list to request a confirmed specification and quotation."
      >
        <div className="flex flex-wrap gap-3">
          <Button to="/quotation" size="lg">
            Request a quotation
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button
            variant="outlineLight"
            size="lg"
            onClick={openCart}
          >
            <ClipboardList className="h-4 w-4 text-teal-300" aria-hidden="true" />
            Enquiry List ({totalUnits})
          </Button>
          <Button href={generalEnquiryLink} variant="outlineLight" size="lg">
            Ask on WhatsApp
          </Button>
        </div>
      </PageHero>

      {/* 8-Category Industrial Marketplace Navigation */}
      <section className="on-dark relative overflow-hidden border-t border-white/10 bg-graphite-950 py-16 text-white sm:py-20">
        <div className="pointer-events-none absolute inset-0 bg-blueprint opacity-40" aria-hidden="true" />
        <Container className="relative">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <Reveal>
              <p className="font-mono text-[0.62rem] uppercase tracking-[0.22em] text-teal-300">
                Equipment Categories
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight !text-white sm:text-3xl">
                Eight core industrial disciplines.
              </h2>
            </Reveal>
            <Link
              to="/advisor"
              className="inline-flex items-center gap-1.5 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-ember-400 transition-colors hover:text-white"
            >
              Open Equipment Advisor <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((cat, idx) => (
              <Reveal key={cat.slug} delay={Math.min(idx * 0.04, 0.2)}>
                <CategoryFilterCard
                  category={cat}
                  index={idx + 1}
                  stats={categoryStats[cat.slug]}
                  active={activeCategory === cat.slug}
                  onSelect={(slug) => selectCategory(slug, true)}
                />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Search, Filter, Sort & Product Cards */}
      <section ref={catalogueRef} className="on-dark relative border-t border-white/10 bg-graphite-950 py-16 text-white sm:py-20">
        <Container>
          <div className="rounded-sm border border-white/10 bg-graphite-900/90 p-4 shadow-deep backdrop-blur-xl sm:p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
              <div className="relative flex-1">
                <label htmlFor="catalogue-search" className="sr-only">
                  Search the machinery marketplace
                </label>
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" aria-hidden="true" />
                <input
                  id="catalogue-search"
                  type="text"
                  value={q}
                  onChange={(e) => update({ q: e.target.value })}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape' && q) {
                      update({ q: '' });
                    }
                  }}
                  placeholder="Search pumps, motors, generators, valves, specifications…"
                  className="w-full rounded-sm border border-white/15 bg-graphite-950 py-3 pl-10 pr-10 text-sm text-white placeholder:text-charcoal-400 focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-400/20"
                />
                {q && (
                  <button
                    type="button"
                    onClick={() => update({ q: '' })}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-sm p-1 text-charcoal-400 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={sort}
                  onChange={(e) => update({ sort: e.target.value === 'featured' ? '' : e.target.value })}
                  aria-label="Sort equipment"
                  className="rounded-sm border border-white/15 bg-graphite-950 px-3.5 py-2.5 text-xs font-medium text-white focus:border-teal-400 focus:outline-none"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="name_asc">Name: A to Z</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>

                <button
                  type="button"
                  onClick={openCart}
                  className="inline-flex items-center gap-2 rounded-sm border border-teal-400/40 bg-teal-500/15 px-3.5 py-2.5 font-mono text-[0.6rem] uppercase tracking-[0.14em] text-teal-200 transition-colors hover:bg-teal-500 hover:text-white"
                >
                  <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
                  Enquiry List ({totalUnits})
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by equipment category">
                <span className="mr-1 inline-flex items-center gap-1.5 font-mono text-[0.55rem] uppercase tracking-[0.18em] text-charcoal-400">
                  <Filter className="h-3 w-3" aria-hidden="true" /> Filter
                </span>
                <button
                  type="button"
                  onClick={() => update({ category: '' })}
                  aria-pressed={!activeCategory}
                  className={`rounded-sm px-3 py-1.5 text-xs font-semibold transition-colors ${
                    !activeCategory
                      ? 'bg-teal-500 text-white'
                      : 'border border-white/12 text-charcoal-300 hover:border-teal-400 hover:text-white'
                  }`}
                >
                  All Equipment
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => selectCategory(cat.slug, false)}
                    aria-pressed={activeCategory === cat.slug}
                    className={`rounded-sm px-3 py-1.5 text-xs font-semibold transition-colors ${
                      activeCategory === cat.slug
                        ? 'bg-teal-500 text-white'
                        : 'border border-white/12 text-charcoal-300 hover:border-teal-400 hover:text-white'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 font-mono text-[0.58rem] uppercase tracking-[0.16em] text-charcoal-400">
                <SlidersHorizontal className="h-3.5 w-3.5 text-teal-400" aria-hidden="true" />
                {filteredProducts.length} of {allProducts.length} items
              </div>
            </div>
          </div>

          {filteredProducts.length > 0 ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product, i) => (
                <Reveal key={product.id} delay={Math.min(i * 0.04, 0.24)}>
                  <TiltCard max={3} className="h-full">
                    <ProductCard product={product} tone="dark" />
                  </TiltCard>
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-sm border border-dashed border-white/15 bg-graphite-900/60 p-12 text-center">
              <SearchX className="mx-auto h-8 w-8 text-charcoal-400" aria-hidden="true" />
              <p className="mt-4 font-display text-xl font-bold !text-white">No equipment matches that search</p>
              <p className="mx-auto mt-2 max-w-md text-sm text-charcoal-300">
                Try a broader term, clear your category filter, or send your duty requirement directly to our engineering team.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button onClick={() => setParams({}, { replace: true })} variant="outlineLight">
                  Clear filters
                </Button>
                <Button to="/quotation">Describe the requirement</Button>
              </div>
            </div>
          )}

          <p className="mt-8 max-w-3xl text-xs leading-relaxed text-charcoal-400">
            <span className="font-semibold text-white">Marketplace transparency.</span> Sourcing profiles describe
            equipment families HYCOTEX specifies and supplies. No brand, model, capacity, price or stock availability
            is fabricated or implied unless explicitly marked as verified. Actual unit photographs, nameplate data, and
            written commercial terms are confirmed per quotation.
          </p>
        </Container>
      </section>

      {/* Waterproofing & protective works */}
      <section className="relative overflow-hidden border-t border-charcoal-200 bg-white py-16 sm:py-24">
        <div className="pointer-events-none absolute inset-0 bg-blueprint-light opacity-30" aria-hidden="true" />
        <Container className="relative">
          <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14">
            <Reveal>
              <p className="font-mono text-[0.62rem] uppercase tracking-[0.22em] text-teal-700">
                Waterproofing &amp; protective works
              </p>
              <h2 className="mt-3 font-display text-3xl font-extrabold leading-[1.05] tracking-[-0.035em] text-graphite-950 sm:text-4xl">
                We also protect
                <br />
                the structure itself.
              </h2>
              <p className="mt-4 max-w-lg text-[0.95rem] leading-relaxed text-charcoal-600">
                HYCOTEX carries out waterproofing and protective works alongside equipment supply and
                engineering. On large concrete decks and slabs, the job is preparation, falls, detailing
                and a waterproofing system applied properly — then inspected before it is covered up.
              </p>
              <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                {[
                  'Surface preparation and repair',
                  'Waterproofing systems and coatings',
                  'Falls, drainage and detailing',
                  'Site supervision and inspection',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm leading-relaxed text-charcoal-700">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button to="/quotation?service=waterproofing-protective-works" size="md">
                  Discuss a waterproofing scope
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
                <a
                  href={generalEnquiryLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-charcoal-600 hover:text-graphite-950"
                >
                  Send photographs on WhatsApp
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <div className="grid grid-cols-2 gap-3">
                {[
                  {
                    src: '/images/projects/waterproofing-deck-01.webp',
                    alt: 'HYCOTEX waterproofing crew preparing and laying a waterproofing layer on a large concrete deck',
                    caption: 'Deck preparation and waterproofing works',
                  },
                  {
                    src: '/images/projects/waterproofing-deck-02.webp',
                    alt: 'Two HYCOTEX workers in coveralls and hard hats standing on a completed waterproofed concrete deck',
                    caption: 'Treated deck surface at handover',
                  },
                ].map((photo) => (
                  <figure key={photo.src} className="group">
                    <div className="relative aspect-[3/4] overflow-hidden rounded-sm border border-charcoal-200 bg-charcoal-100">
                      <img
                        src={photo.src}
                        alt={photo.alt}
                        loading="lazy"
                        className="h-full w-full object-cover object-[center_42%] transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-sm bg-graphite-950/85 px-2 py-1 font-mono text-[0.5rem] uppercase tracking-[0.14em] text-white backdrop-blur-sm">
                        <Camera className="h-3 w-3 text-teal-300" aria-hidden="true" />
                        Site photo
                      </span>
                    </div>
                    <figcaption className="mt-2 text-[0.68rem] leading-relaxed text-charcoal-600">
                      {photo.caption}
                    </figcaption>
                  </figure>
                ))}
              </div>
              <p className="mt-3 flex items-start gap-2 text-[0.65rem] leading-relaxed text-charcoal-600">
                <Layers className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Photographs from waterproofing work carried out by HYCOTEX. Client name, location and
                completion date are not published here.
              </p>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* sourcing process */}
      <section className="on-dark relative overflow-hidden bg-graphite-950 py-16 text-white sm:py-20">
        <div className="pointer-events-none absolute inset-0 bg-blueprint opacity-40" aria-hidden="true" />
        <Container className="relative">
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
            <Reveal>
              <p className="font-mono text-[0.6rem] uppercase tracking-[0.24em] text-teal-300">How sourcing works</p>
              <h2 className="mt-3 font-display text-3xl font-extrabold leading-[1.03] tracking-[-0.04em] !text-white sm:text-4xl">
                From duty point
                <br />
                to delivered unit.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-charcoal-300">
                The marketplace is a starting point. The real work is matching a machine to an application and standing
                behind the specification.
              </p>
              <Button to="/quotation" className="mt-6">
                Start a specification
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Reveal>

            <div className="grid gap-px overflow-hidden rounded-sm border border-white/10 bg-white/10 sm:grid-cols-3">
              {sourcingSteps.map((s, i) => (
                <Reveal key={s.n} delay={i * 0.06}>
                  <div className="h-full bg-graphite-950 p-5">
                    <span className="font-mono text-[0.6rem] tracking-[0.18em] text-teal-300">{s.n}</span>
                    <h3 className="mt-3 font-display text-base font-bold !text-white">{s.title}</h3>
                    <p className="mt-2 text-[0.8rem] leading-relaxed text-charcoal-400">{s.text}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}

import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  ClipboardList,
  FileText,
  Minus,
  Plus,
} from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { imageTypeMeta } from '@/components/product/ImageTypeBadge';
import { ProductImage } from '@/components/product/ProductImage';
import { PriceDisplay } from '@/components/product/PriceDisplay';
import { StockBadge } from '@/components/product/StockBadge';
import { ProductCard } from '@/components/product/ProductCard';
import { DeferredPumpExplorer } from '@/components/pump/DeferredPumpExplorer';
import { useEnquiryCart } from '@/context/EnquiryCartContext';
import {
  getMarketplaceProductBySlug,
  getRelatedMarketplaceProducts,
} from '@/services/marketplaceRepository';
import { siteConfig } from '@/config/site';
import { productEnquiryLink } from '@/lib/whatsapp';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import NotFound from './NotFound';

export default function ProductDetail() {
  const { slug = '' } = useParams();
  const product = getMarketplaceProductBySlug(slug);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const { addItem, openCart, getItemQuantity } = useEnquiryCart();

  useDocumentTitle(
    product?.name ?? 'Machinery',
    product?.description ?? 'HYCOTEX industrial machinery and equipment sourcing.',
  );

  if (!product) {
    return <NotFound message="That product is not in our marketplace catalogue." />;
  }

  const image = product.images[activeImage] ?? product.images[0];
  const quoteHref = `/quotation?product=${encodeURIComponent(product.slug)}`;
  const related = getRelatedMarketplaceProducts(product, 3);
  const inCartQty = getItemQuantity(product.id);

  const handleAdd = () => {
    addItem(product, quantity, false);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1800);
  };

  return (
    <>
      {/* Dark graphite hero header so the fixed light header always has high contrast */}
      <section className="on-dark relative overflow-hidden bg-graphite-950 pb-14 pt-28 text-white sm:pb-20 sm:pt-32">
        <div className="pointer-events-none absolute inset-0 bg-blueprint opacity-45" aria-hidden="true" />
        <div
          className="pointer-events-none absolute right-[-10%] top-0 h-[32rem] w-[32rem] rounded-full bg-teal-600/15 blur-[110px]"
          aria-hidden="true"
        />

        <Container className="relative">
          <Link
            to={`/products?category=${encodeURIComponent(product.categorySlug)}`}
            className="inline-flex items-center gap-2 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-charcoal-300 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            {product.categoryName ?? 'All machinery'}
          </Link>

          <div className="mt-8 grid gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:items-start">
            {/* Gallery column */}
            <div>
              <div className="overflow-hidden rounded-sm border border-white/10 bg-graphite-900 shadow-deep">
                <ProductImage
                  product={{ ...product, images: image ? [image] : [] }}
                  className="border-white/10 bg-graphite-950"
                />
              </div>

              {image && (
                <p className="mt-3 text-xs leading-relaxed text-charcoal-300">
                  {imageTypeMeta[image.type].explain}
                </p>
              )}

              {product.images.length > 1 && (
                <ul className="mt-4 flex flex-wrap gap-3">
                  {product.images.map((img, i) => (
                    <li key={img.id}>
                      <button
                        type="button"
                        onClick={() => setActiveImage(i)}
                        aria-label={`Show image ${i + 1}: ${imageTypeMeta[img.type].label}`}
                        aria-pressed={i === activeImage}
                        className={`h-16 w-20 overflow-hidden rounded-sm border-2 transition-colors ${
                          i === activeImage ? 'border-teal-400' : 'border-white/15 hover:border-white/40'
                        }`}
                      >
                        <img
                          src={img.url}
                          alt=""
                          width={1200}
                          height={900}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover"
                        />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Primary details & Add to Enquiry */}
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-teal-300">
                  {product.categoryName}
                </span>
                {product.availabilityVerified && product.stockStatus ? (
                  <StockBadge status={product.stockStatus} />
                ) : null}
              </div>

              <h1 className="mt-3 font-display text-3xl font-extrabold leading-[1.06] tracking-[-0.04em] !text-white sm:text-4xl lg:text-[2.75rem]">
                {product.name}
              </h1>

              <p className="mt-3 font-mono text-xs uppercase tracking-[0.14em] text-charcoal-300">
                {product.brand ? `Brand: ${product.brand}` : 'Brand: Confirmed per quotation'}
                {product.modelNumber ? ` · Model: ${product.modelNumber}` : ' · Model: Confirmed per quotation'}
                {product.sku ? ` · SKU: ${product.sku}` : ''}
              </p>

              <div className="mt-6 rounded-sm border border-white/10 bg-graphite-900/75 p-5">
                <PriceDisplay product={product} size="lg" tone="dark" />
                {product.supplier && (
                  <p className="mt-2 text-xs text-charcoal-300">
                    Verified supplier: {product.supplier}
                    {product.location ? ` (${product.location})` : ''}
                  </p>
                )}
              </div>

              {product.description && (
                <p className="mt-6 text-sm leading-relaxed text-charcoal-200 sm:text-base">
                  {product.description}
                </p>
              )}

              {/* Quantity selector & Add to Enquiry */}
              <div className="mt-7 rounded-sm border border-white/10 bg-graphite-900/60 p-5">
                <div className="flex flex-wrap items-center gap-4">
                  <div>
                    <label
                      htmlFor="detail-qty"
                      className="block font-mono text-[0.58rem] uppercase tracking-[0.16em] text-charcoal-400"
                    >
                      Quantity
                    </label>
                    <div className="mt-1.5 inline-flex items-center rounded-sm border border-white/15 bg-graphite-950">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                        className="inline-flex h-10 w-10 items-center justify-center text-charcoal-300 hover:text-white"
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <input
                        id="detail-qty"
                        type="number"
                        min={1}
                        max={999}
                        value={quantity}
                        onChange={(e) => {
                          const n = parseInt(e.target.value, 10);
                          setQuantity(Number.isFinite(n) && n > 0 ? n : 1);
                        }}
                        className="h-10 w-14 bg-transparent text-center font-mono text-sm text-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => q + 1)}
                        aria-label="Increase quantity"
                        className="inline-flex h-10 w-10 items-center justify-center text-charcoal-300 hover:text-white"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-wrap gap-3 pt-4 sm:pt-5">
                    <Button onClick={handleAdd} size="lg" className="flex-1">
                      {justAdded ? (
                        <>
                          <Check className="h-4 w-4" aria-hidden="true" /> Added to Enquiry
                        </>
                      ) : (
                        <>
                          <Plus className="h-4 w-4" aria-hidden="true" /> Add to Enquiry
                        </>
                      )}
                    </Button>

                    {inCartQty > 0 && (
                      <Button onClick={openCart} variant="outlineLight" size="lg">
                        <ClipboardList className="h-4 w-4 text-teal-300" aria-hidden="true" />
                        List ({inCartQty})
                      </Button>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-3 border-t border-white/10 pt-4">
                  <Button to={quoteHref} variant="outlineLight" size="md">
                    <FileText className="h-4 w-4" aria-hidden="true" /> Request Quotation
                  </Button>
                  <Button href={productEnquiryLink(product)} variant="whatsapp" size="md">
                    <WhatsAppIcon className="h-4 w-4" /> Submit Enquiry via WhatsApp
                  </Button>
                </div>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-charcoal-400">
                {siteConfig.delivery.notice}
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* Specifications, Applications & Accessories */}
      <section className="bg-mist-50 py-16 sm:py-20">
        <Container className="grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <div>
            {product.specifications.length > 0 && (
              <Reveal>
                <SectionHeading eyebrow="Technical data" title="Specifications & variables" />
                <dl className="mt-6 divide-y divide-charcoal-200 border-y border-charcoal-200 bg-white px-5">
                  {product.specifications.map((s) => (
                    <div key={s.label} className="grid gap-2 py-3.5 text-sm sm:grid-cols-3 sm:gap-4">
                      <dt className="font-medium text-charcoal-600">{s.label}</dt>
                      <dd className="text-graphite-900 sm:col-span-2">{s.value}</dd>
                    </div>
                  ))}
                </dl>
              </Reveal>
            )}

            {product.applications && product.applications.length > 0 && (
              <Reveal delay={0.06} className="mt-12">
                <h2 className="font-display text-xl font-bold text-graphite-950">Applications &amp; use cases</h2>
                <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {product.applications.map((app) => (
                    <li
                      key={app}
                      className="flex items-start gap-2.5 rounded-sm border border-charcoal-200 bg-white p-3.5 text-sm text-charcoal-700"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" aria-hidden="true" />
                      {app}
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
          </div>

          <div>
            {product.accessories && product.accessories.length > 0 && (
              <Reveal delay={0.08}>
                <div className="rounded-sm border border-charcoal-200 bg-white p-6 shadow-lift">
                  <p className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-teal-700">
                    Accessories &amp; Scope
                  </p>
                  <h2 className="mt-2 font-display text-xl font-bold text-graphite-950">
                    Compatible parts &amp; options
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-charcoal-600">
                    Accessory scope is confirmed per unit and duty; items below are not included unless stated in your
                    written quotation.
                  </p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {product.accessories.map((acc) => (
                      <li
                        key={acc}
                        className="rounded-sm border border-charcoal-200 bg-mist-50 px-3 py-1.5 text-xs font-medium text-charcoal-700"
                      >
                        {acc}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            )}
          </div>
        </Container>
      </section>

      {/* Interactive Live 3D Viewer for Centrifugal Pumps */}
      {product.viewer && (
        <section className="on-dark relative overflow-hidden bg-graphite-950 py-16 text-white sm:py-20">
          <div className="pointer-events-none absolute inset-0 bg-blueprint opacity-40" aria-hidden="true" />
          <Container className="relative">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <Reveal>
                <SectionHeading
                  tone="dark"
                  eyebrow="Interactive 3D explorer"
                  title="Inspect a centrifugal pump assembly."
                  intro="A genuine live 3D assembly is available for this equipment family. Rotate it, explode it and select components. The model is illustrative — not a specific offered unit."
                />
              </Reveal>
              <span className="rounded-sm border border-white/15 px-3 py-2 font-mono text-[0.55rem] uppercase tracking-[0.18em] text-charcoal-300">
                Live Three.js · 15 components
              </span>
            </div>
            <div className="mt-8">
              <DeferredPumpExplorer />
            </div>
          </Container>
        </section>
      )}

      {/* Related Equipment */}
      {related.length > 0 && (
        <section className="on-dark border-t border-white/10 bg-graphite-950 py-16 text-white sm:py-20">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionHeading tone="dark" eyebrow="Related equipment" title="Continue through the marketplace" />
              <Link
                to="/products"
                className="font-mono text-[0.6rem] uppercase tracking-[0.18em] text-teal-300 hover:text-white"
              >
                All machinery →
              </Link>
            </div>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} tone="dark" />
              ))}
            </div>
          </Container>
        </section>
      )}
    </>
  );
}

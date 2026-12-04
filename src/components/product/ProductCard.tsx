import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Box, Check, Plus } from 'lucide-react';
import { categories } from '@/data/categories';
import type { Product } from '@/types';
import { ProductImage } from './ProductImage';
import { PriceDisplay } from './PriceDisplay';
import { StockBadge } from './StockBadge';
import { useEnquiryCart } from '@/context/EnquiryCartContext';

const sourceLabels: Record<NonNullable<Product['sourceType']>, string> = {
  verified_company_stock: 'Verified company stock',
  externally_researched: 'Verified Nigerian supplier',
  reference_catalogue: 'Sourcing profile · Quote on duty',
};

export function ProductCard({
  product,
  tone = 'dark',
}: {
  product: Product;
  tone?: 'dark' | 'light';
}) {
  const { addItem, getItemQuantity } = useEnquiryCart();
  const qtyInCart = getItemQuantity(product.id);
  const category = categories.find((c) => c.slug === product.categorySlug);
  const categoryName = product.categoryName ?? category?.name ?? 'Industrial Equipment';
  const detailHref = `/products/${product.slug}`;
  const dark = tone === 'dark';

  const brandLine =
    product.brand || product.modelNumber
      ? [product.brand, product.modelNumber].filter(Boolean).join(' · ')
      : 'Brand & model confirmed per quotation';

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      className={`group relative flex h-full flex-col overflow-hidden rounded-sm border transition-all duration-300 ${
        dark
          ? 'border-white/10 bg-graphite-900/80 hover:border-teal-400/60 hover:bg-graphite-900 hover:shadow-glow'
          : 'border-charcoal-200 bg-white hover:border-teal-500/60 hover:shadow-lift'
      }`}
    >
      <Link to={detailHref} aria-label={`View details for ${product.name}`} className="relative block">
        <ProductImage
          product={product}
          className={dark ? 'border-white/10 bg-graphite-950' : ''}
        />
        {product.viewer && (
          <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-sm border border-teal-400/40 bg-graphite-950/85 px-2 py-1 font-mono text-[0.52rem] uppercase tracking-[0.14em] text-teal-200 backdrop-blur-sm">
            <Box className="h-3 w-3 text-teal-400" aria-hidden="true" />
            3D Model
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <p className={`font-mono text-[0.58rem] uppercase tracking-[0.16em] ${dark ? 'text-teal-300' : 'text-teal-700'}`}>
            {categoryName}
          </p>
          {product.availabilityVerified && product.stockStatus ? (
            <StockBadge status={product.stockStatus} />
          ) : null}
        </div>

        <h3 className={`mt-2 font-display text-lg font-bold leading-snug tracking-tight ${dark ? '!text-white' : '!text-graphite-950'}`}>
          <Link to={detailHref} className={`transition-colors ${dark ? 'hover:text-teal-300' : 'hover:text-teal-700'}`}>
            {product.name}
          </Link>
        </h3>

        <p className={`mt-1.5 font-mono text-[0.6rem] uppercase tracking-[0.12em] ${dark ? 'text-charcoal-400' : 'text-charcoal-600'}`}>
          {brandLine}
          {product.sku ? ` · SKU ${product.sku}` : ''}
        </p>

        {product.description && (
          <p className={`mt-2.5 line-clamp-2 text-xs leading-relaxed sm:text-[0.82rem] ${dark ? 'text-charcoal-300' : 'text-charcoal-600'}`}>
            {product.description}
          </p>
        )}

        {product.specifications.length > 0 && (
          <dl className={`mt-4 space-y-1.5 border-y py-3 text-xs ${dark ? 'border-white/10' : 'border-charcoal-100'}`}>
            {product.specifications.slice(0, 3).map((spec) => (
              <div key={spec.label} className="flex items-baseline justify-between gap-3">
                <dt className={`shrink-0 font-mono text-[0.56rem] uppercase tracking-[0.12em] ${dark ? 'text-charcoal-400' : 'text-charcoal-600'}`}>
                  {spec.label}
                </dt>
                <dd className={`truncate text-right text-[0.74rem] ${dark ? 'text-charcoal-200' : 'text-charcoal-700'}`}>
                  {spec.value}
                </dd>
              </div>
            ))}
          </dl>
        )}

        <div className="mt-4">
          <PriceDisplay product={product} tone={tone} />
          {product.supplier && (
            <p className={`mt-1 text-[0.68rem] ${dark ? 'text-charcoal-400' : 'text-charcoal-600'}`}>
              Supplier: {product.supplier}
              {product.location ? ` (${product.location})` : ''}
            </p>
          )}
        </div>

        <p className={`mt-3 font-mono text-[0.54rem] uppercase tracking-[0.14em] ${dark ? 'text-charcoal-400' : 'text-charcoal-600'}`}>
          {product.sourceType ? sourceLabels[product.sourceType] : 'Marketplace listing'}
        </p>

        <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
          <Link
            to={detailHref}
            className={`inline-flex items-center justify-center gap-1.5 rounded-sm border px-3 py-2.5 font-display text-xs font-semibold transition-colors ${
              dark
                ? 'border-white/20 bg-white/[0.03] text-white hover:border-teal-400 hover:bg-white/[0.08]'
                : 'border-graphite-900/20 text-graphite-900 hover:border-teal-600 hover:bg-graphite-950 hover:text-white'
            }`}
          >
            View Details
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => addItem(product, 1, false)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-sm px-3 py-2.5 font-display text-xs font-semibold transition-colors ${
              qtyInCart > 0
                ? 'border border-teal-400/60 bg-teal-500/20 text-teal-200 hover:bg-teal-500 hover:text-white'
                : 'bg-teal-500 text-white hover:bg-teal-400'
            }`}
          >
            {qtyInCart > 0 ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                In List ({qtyInCart})
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add to Enquiry
              </>
            )}
          </button>
        </div>
      </div>

      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-teal-400 transition-transform duration-500 group-hover:scale-x-100"
      />
    </motion.article>
  );
}

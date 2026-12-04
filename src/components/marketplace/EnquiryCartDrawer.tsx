import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ClipboardList, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useEnquiryCart } from '@/context/EnquiryCartContext';
import { resolvePricing } from '@/lib/pricing';
import { formatNaira } from '@/lib/format';
import { Button } from '@/components/ui/Button';

export function EnquiryCartDrawer() {
  const { items, isOpen, totalUnits, verifiedEstimate, closeCart, updateQuantity, removeItem, clearCart } =
    useEnquiryCart();
  const { pathname } = useLocation();

  useEffect(() => {
    closeCart();
  }, [pathname, closeCart]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart();
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, closeCart]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="on-dark fixed inset-0 z-[75] flex justify-end" role="dialog" aria-modal="true" aria-label="Equipment enquiry cart">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeCart}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            aria-hidden="true"
          />

          {/* Slide-over panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-white/10 bg-graphite-950 text-white shadow-deep"
          >
            <div className="flex items-center justify-between border-b border-white/10 bg-graphite-900/90 px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-sm border border-teal-400/30 bg-teal-500/10 text-teal-300">
                  <ClipboardList className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-sm font-bold tracking-tight !text-white">
                    Enquiry List ({totalUnits})
                  </h2>
                  <p className="font-mono text-[0.58rem] uppercase tracking-[0.16em] text-charcoal-400">
                    Specification &amp; Quotation Queue
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Close enquiry cart"
                className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-white/10 text-charcoal-300 transition-colors hover:border-teal-400 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center rounded-sm border border-dashed border-white/15 bg-white/[0.02] p-8 text-center">
                  <ShoppingBag className="h-9 w-9 text-charcoal-400" aria-hidden="true" />
                  <p className="mt-4 font-display text-lg font-bold !text-white">No equipment selected yet</p>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal-400">
                    Add pumps, motors, generators, valves, or spare parts from the machinery marketplace to prepare a
                    combined enquiry.
                  </p>
                  <Link
                    to="/products"
                    onClick={closeCart}
                    className="mt-6 inline-flex items-center gap-2 rounded-sm bg-teal-500 px-4 py-2.5 font-display text-xs font-semibold text-white transition-colors hover:bg-teal-400"
                  >
                    Browse machinery
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              ) : (
                <ul className="space-y-3">
                  {items.map((item) => {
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

                    return (
                      <li
                        key={item.productId}
                        className="rounded-sm border border-white/10 bg-graphite-900/75 p-3.5 transition-colors hover:border-white/20"
                      >
                        <div className="flex gap-3">
                          <Link
                            to={`/products/${item.slug}`}
                            onClick={closeCart}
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
                              onClick={closeCart}
                              className="mt-0.5 block truncate font-display text-sm font-bold text-white hover:text-teal-300"
                            >
                              {item.name}
                            </Link>
                            {(item.brand || item.modelNumber) && (
                              <p className="mt-0.5 truncate text-xs text-charcoal-400">
                                {[item.brand, item.modelNumber].filter(Boolean).join(' · ')}
                              </p>
                            )}
                            <p className="mt-1 font-mono text-xs text-charcoal-200">
                              {pricing.kind === 'confirmed' ? (
                                <span className="font-semibold text-white">
                                  {formatNaira(pricing.priceNgn)} × {item.quantity} ={' '}
                                  <span className="text-teal-300">{formatNaira(pricing.priceNgn * item.quantity)}</span>
                                </span>
                              ) : pricing.kind === 'needs_confirmation' && pricing.priceNgn !== undefined ? (
                                <span className="text-ember-300">
                                  Last listed {formatNaira(pricing.priceNgn)} (confirm price)
                                </span>
                              ) : (
                                <span className="text-charcoal-300">Price on quotation</span>
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5">
                          <div className="inline-flex items-center rounded-sm border border-white/15 bg-graphite-950">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                              aria-label={`Decrease quantity of ${item.name}`}
                              className="inline-flex h-7 w-7 items-center justify-center text-charcoal-300 hover:text-white"
                            >
                              <Minus className="h-3 w-3" aria-hidden="true" />
                            </button>
                            <span
                              className="min-w-[2rem] text-center font-mono text-xs tabular-nums text-white"
                              aria-label="Quantity"
                            >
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
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-white/10 bg-graphite-900/90 p-5">
                <div className="space-y-1.5 text-sm">
                  {verifiedEstimate.hasPricedItems && (
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-charcoal-300">
                        Verified subtotal ({verifiedEstimate.pricedItemCount} item
                        {verifiedEstimate.pricedItemCount === 1 ? '' : 's'})
                      </span>
                      <span className="font-display text-lg font-bold text-white">
                        {formatNaira(verifiedEstimate.verifiedTotalNgn)}
                      </span>
                    </div>
                  )}
                  {verifiedEstimate.hasQuotedItems && (
                    <p className="text-xs leading-relaxed text-charcoal-400">
                      {verifiedEstimate.quotedItemCount} item
                      {verifiedEstimate.quotedItemCount === 1 ? ' requires' : 's require'} formal quotation against
                      your duty &amp; delivery specification.
                    </p>
                  )}
                </div>

                <div className="mt-4 flex flex-col gap-2">
                  <Button to="/enquiry" onClick={closeCart} size="lg" className="w-full">
                    Continue to enquiry form
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <button
                    type="button"
                    onClick={clearCart}
                    className="py-1.5 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-charcoal-400 transition-colors hover:text-white"
                  >
                    Clear selected items
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

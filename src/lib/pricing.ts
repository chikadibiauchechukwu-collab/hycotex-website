import { siteConfig } from '@/config/site';
import type { Product } from '@/types';
import { daysSince } from './format';

export type EffectivePricing =
  | { kind: 'confirmed'; priceNgn: number; verifiedAt: string }
  | { kind: 'needs_confirmation'; priceNgn?: number; verifiedAt?: string; stale: boolean }
  | { kind: 'quotation' };

/**
 * Resolves what the customer should be shown. A "confirmed" price whose
 * verification has expired is automatically downgraded to
 * "needs_confirmation", so a stale price is never presented as verified.
 */
export function resolvePricing(p: Product, now: Date = new Date()): EffectivePricing {
  if (p.pricingStatus === 'quotation' || p.priceNgn === undefined) {
    return p.pricingStatus === 'needs_confirmation'
      ? { kind: 'needs_confirmation', stale: false }
      : { kind: 'quotation' };
  }

  if (p.pricingStatus === 'confirmed' && p.priceVerifiedAt) {
    const limit = p.verificationExpiryDays ?? siteConfig.defaultPriceExpiryDays;
    if (daysSince(p.priceVerifiedAt, now) <= limit) {
      return { kind: 'confirmed', priceNgn: p.priceNgn, verifiedAt: p.priceVerifiedAt };
    }
    return { kind: 'needs_confirmation', priceNgn: p.priceNgn, verifiedAt: p.priceVerifiedAt, stale: true };
  }

  return {
    kind: 'needs_confirmation',
    priceNgn: p.priceNgn,
    verifiedAt: p.priceVerifiedAt,
    stale: false,
  };
}

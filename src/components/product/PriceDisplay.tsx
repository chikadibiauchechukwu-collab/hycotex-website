import { AlertTriangle, CheckCircle2, FileText } from 'lucide-react';
import type { Product } from '@/types';
import { resolvePricing } from '@/lib/pricing';
import { formatDate, formatNaira } from '@/lib/format';

export function PriceDisplay({
  product,
  size = 'md',
  tone = 'light',
}: {
  product: Product;
  size?: 'md' | 'lg';
  tone?: 'light' | 'dark';
}) {
  const pricing = resolvePricing(product);
  const amount = size === 'lg' ? 'text-3xl' : 'text-xl';
  const dark = tone === 'dark';

  if (pricing.kind === 'confirmed') {
    return (
      <div>
        <p className={`font-display font-bold ${dark ? 'text-white' : 'text-graphite-950'} ${amount}`}>
          {formatNaira(pricing.priceNgn)}
        </p>
        <p className={`mt-1 flex items-center gap-1.5 text-xs ${dark ? 'text-charcoal-300' : 'text-charcoal-600'}`}>
          <CheckCircle2 className={`h-3.5 w-3.5 ${dark ? 'text-teal-300' : 'text-graphite-700'}`} aria-hidden="true" />
          Price verified on {formatDate(pricing.verifiedAt)}
        </p>
      </div>
    );
  }

  if (pricing.kind === 'needs_confirmation') {
    return (
      <div>
        {pricing.priceNgn !== undefined && (
          <p className={`font-display font-bold ${dark ? 'text-charcoal-200' : 'text-charcoal-600'} ${amount}`}>
            <span className="mr-1.5 text-xs font-medium uppercase tracking-wider">Last listed</span>
            {formatNaira(pricing.priceNgn)}
          </p>
        )}
        <p className={`mt-1 flex items-center gap-1.5 text-xs font-medium ${dark ? 'text-ember-300' : 'text-amber-800'}`}>
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {pricing.stale && pricing.verifiedAt
            ? `Verification expired (last verified ${formatDate(pricing.verifiedAt)}). Confirm price before ordering.`
            : 'Price requires confirmation before ordering.'}
        </p>
      </div>
    );
  }

  return (
    <p className={`flex items-center gap-2 font-display text-base font-semibold ${dark ? 'text-teal-300' : 'text-graphite-900'}`}>
      <FileText className={`h-4 w-4 ${dark ? 'text-teal-400' : 'text-teal-600'}`} aria-hidden="true" />
      Request Current Price
    </p>
  );
}

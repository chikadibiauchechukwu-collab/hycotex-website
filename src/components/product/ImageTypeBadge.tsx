import { BadgeCheck, Camera, Info } from 'lucide-react';
import type { ProductImage } from '@/types';

interface Meta {
  label: string;
  explain: string;
  className: string;
  Icon: typeof Camera;
}

export const imageTypeMeta: Record<ProductImage['type'], Meta> = {
  actual: {
    label: 'Actual HYCOTEX photo',
    explain: 'A photograph of equipment HYCOTEX holds or has supplied.',
    className: 'bg-graphite-900 text-white',
    Icon: Camera,
  },
  manufacturer: {
    label: 'Manufacturer image',
    explain: 'Supplied by the manufacturer. Brand and model are credited. Not a photo of our stock.',
    className: 'bg-teal-100 text-teal-900',
    Icon: BadgeCheck,
  },
  illustrative: {
    label: 'Illustrative image',
    explain: 'A generic category picture. It does not show a specific item in stock.',
    className: 'bg-charcoal-100 text-charcoal-700',
    Icon: Info,
  },
};

export function ImageTypeBadge({ image, className = '' }: { image: Pick<ProductImage, 'type' | 'attribution'>; className?: string }) {
  const { label, Icon, className: tone } = imageTypeMeta[image.type];
  const credit =
    image.type === 'manufacturer' && image.attribution
      ? ` · ${image.attribution.brand} ${image.attribution.model}`
      : '';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 font-mono text-[0.68rem] font-medium uppercase tracking-wider ${tone} ${className}`}
    >
      <Icon className="h-3 w-3" aria-hidden="true" />
      {label}
      {credit}
    </span>
  );
}

/** Explains the three image classes on the catalogue page. */
export function ImageTypeLegend() {
  return (
    <dl className="grid gap-4 sm:grid-cols-3">
      {(Object.keys(imageTypeMeta) as ProductImage['type'][]).map((key) => {
        const m = imageTypeMeta[key];
        return (
          <div key={key} className="rounded-sm border border-charcoal-100 bg-white p-4">
            <dt>
              <span className={`inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 font-mono text-[0.68rem] font-medium uppercase tracking-wider ${m.className}`}>
                <m.Icon className="h-3 w-3" aria-hidden="true" />
                {m.label}
              </span>
            </dt>
            <dd className="mt-2 text-sm leading-relaxed text-charcoal-600">{m.explain}</dd>
          </div>
        );
      })}
    </dl>
  );
}

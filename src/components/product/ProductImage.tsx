import { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';
import type { Product } from '@/types';
import { ImageTypeBadge } from './ImageTypeBadge';
import { CategoryIcon } from './CategoryIcon';

interface ProductImageProps {
  product: Pick<Product, 'name' | 'categorySlug' | 'images'> & Partial<Pick<Product, 'slug'>>;
  className?: string;
}

/**
 * Fixed-ratio, lazy-loaded product image with a two-stage fallback:
 * photo -> SVG placeholder -> labelled icon placeholder.
 * The fixed aspect ratio reserves space before the image loads (no layout shift).
 */
export function ProductImage({ product, className = '' }: ProductImageProps) {
  const image = product.images[0];
  const [stage, setStage] = useState<0 | 1 | 2>(0);
  const imageUrl = image?.url;

  useEffect(() => {
    setStage(0);
  }, [imageUrl]);

  const svgFallback = product.slug ? `/images/equipment/${product.slug}.svg` : undefined;

  if (!image || (stage === 2 || (stage === 1 && !svgFallback))) {
    return (
      <div className={`relative flex aspect-[4/3] flex-col items-center justify-center gap-3 border-b border-charcoal-100 bg-gradient-to-b from-white to-mist-100 text-charcoal-600 ${className}`}>
        <CategoryIcon slug={product.categorySlug} className="h-12 w-12 text-teal-700/70" />
        <span className="flex items-center gap-1.5 text-xs">
          <ImageOff className="h-3.5 w-3.5" aria-hidden="true" /> Image placeholder
        </span>
      </div>
    );
  }

  const src = stage === 0 ? image.url : svgFallback!;

  return (
    <div className={`relative aspect-[4/3] overflow-hidden border-b border-charcoal-100 bg-mist-100 ${className}`}>
      <img
        src={src}
        alt={stage === 0 ? image.alt : `${product.name} — illustrative placeholder`}
        width={1200}
        height={900}
        loading="lazy"
        decoding="async"
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        onError={() => setStage((s) => (s === 0 && svgFallback ? 1 : 2))}
        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-graphite-950/50 to-transparent" aria-hidden="true" />
      <ImageTypeBadge image={image} className="absolute bottom-2 left-2" />
    </div>
  );
}

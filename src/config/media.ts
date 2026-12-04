import type { ImageType } from '@/types';

/**
 * Site imagery, each with its trust classification.
 *
 * - founder: a photograph supplied by HYCOTEX. It was cropped (not retouched)
 *   from the company flyer. Replace /public/images/founder.jpg with the original
 *   high-resolution photograph when available; keep the same file name.
 * - brandWinch: ARTWORK from the brand concept. It is illustrative only and is
 *   NOT an item HYCOTEX holds in stock, so it is always shown with an
 *   "Illustrative image" label. Replace it with genuine photography of real
 *   equipment (labelled "Actual HYCOTEX photo" or "Manufacturer image") as soon
 *   as that is available.
 */
export const media = {
  founder: {
    src: '/images/founder.jpg',
    width: 600,
    height: 935,
    alt: 'Portrait of the HYCOTEX representative wearing a HYCOTEX hard hat and overalls, arms folded, at an industrial site',
    credit: 'Photograph supplied by HYCOTEX NIGERIA LIMITED',
  },
  brandWinch: {
    src: '/images/brand-winch.webp',
    width: 591,
    height: 330,
    alt: 'Illustration of a red industrial winch from the HYCOTEX brand artwork',
    type: 'illustrative' as ImageType,
    note: 'Brand artwork. Not an item in stock.',
  },
} as const;

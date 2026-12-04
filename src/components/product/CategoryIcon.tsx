import {
  Boxes,
  CircleDot,
  Cog,
  Droplets,
  HardHat,
  Layers,
  Package,
  Waves,
  Wind,
  Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/**
 * Category glyphs are simple vector icons. They are ILLUSTRATIVE: they do not
 * depict any specific item and are never presented as stock.
 */
const icons: Record<string, LucideIcon> = {
  // Legacy sourcing profiles.
  'centrifugal-pumps': Droplets,
  'industrial-water-pumps': Waves,
  'submersible-pumps': Waves,
  'multistage-pumps': Layers,
  'industrial-motors': Cog,
  compressors: Wind,
  generators: Zap,
  'valves-and-fittings': CircleDot,
  'construction-machinery': HardHat,
  'mechanical-and-spares': Boxes,
  // Ten industrial equipment categories.
  pumps: Droplets,
  'centrifuges-separators': Layers,
  'air-compressors': Wind,
  'electric-motors': Cog,
  'processing-equipment': Package,
  'water-treatment': Waves,
  'electrical-power': Zap,
  'material-handling': HardHat,
  'industrial-spare-parts': Boxes,
};

export function CategoryIcon({ slug, className = 'h-6 w-6' }: { slug: string; className?: string }) {
  const Icon = icons[slug] ?? Package;
  return <Icon className={className} aria-hidden="true" strokeWidth={1.5} />;
}

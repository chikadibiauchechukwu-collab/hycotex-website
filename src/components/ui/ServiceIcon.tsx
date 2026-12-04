import { Building2, Cog, Droplets, Layers, PencilRuler, Truck, Users, Wrench } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const icons: Record<string, LucideIcon> = {
  'engineering-services': Cog,
  'construction-project-execution': Building2,
  'engineering-planning-design': PencilRuler,
  'equipment-supply-installation': Truck,
  'pumps-centrifugal-machines': Droplets,
  'maintenance-technical-support': Wrench,
  'waterproofing-protective-works': Layers,
  consultancy: Users,
};

export function ServiceIcon({ slug, className = 'h-6 w-6' }: { slug: string; className?: string }) {
  const Icon = icons[slug] ?? Cog;
  return <Icon className={className} aria-hidden="true" strokeWidth={1.5} />;
}

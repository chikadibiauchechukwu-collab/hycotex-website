/**
 * MACHINERY SOURCING PROFILES
 *
 * These entries describe the equipment families HYCOTEX sources and supports.
 * They are NOT stock listings: no brand, model, capacity, price or availability
 * is implied. Every unit is specified and quoted per enquiry. Technical values
 * are confirmed against the actual offered machine before any quotation.
 */

import type { CatalogueProduct, Product } from '@/types';

const CATEGORY_STUDIO_IMAGE: Record<string, string> = {
  pumps: '/images/profiles/centrifugal-pumps.webp',
  'centrifuges-separators': '/images/profiles/mechanical-and-spares.webp',
  generators: '/images/profiles/generators.webp',
  'air-compressors': '/images/profiles/compressors.webp',
  'electric-motors': '/images/profiles/industrial-motors.webp',
  'processing-equipment': '/images/catalogue/processing-equipment.png',
  'water-treatment': '/images/profiles/multistage-pumps.webp',
  'electrical-power': '/images/catalogue/electrical-power.png',
  'material-handling': '/images/catalogue/material-handling.png',
  'industrial-spare-parts': '/images/profiles/mechanical-and-spares.webp',
};

export type EquipmentArtKey =
  | 'pump'
  | 'water'
  | 'submersible'
  | 'multistage'
  | 'motor'
  | 'compressor'
  | 'generator'
  | 'valve'
  | 'machinery'
  | 'spares';

export interface EquipmentProfile {
  slug: string;
  name: string;
  categoryName: string;
  art: EquipmentArtKey;
  headline: string;
  overview: string;
  applications: string[];
  /** The variables confirmed before a unit is quoted — not values or claims. */
  specificationVariables: string[];
  related: string[];
  /**
   * Illustrative reference photograph of the equipment type. Not a photograph
   * of stock; used on the sourcing-profile cards when supplied.
   */
  image?: string;
  imageAlt?: string;
  /** Where a genuine interactive 3D assembly exists. */
  viewer?: boolean;
}

export type PriceType =
  | 'Supplier Listed Price'
  | 'Market Price Estimate'
  | 'Price Requires Confirmation'
  | 'Request a Quote';

export type VerificationStatus = 'pending' | 'verified' | 'needs_verification' | 'approved' | 'rejected';

export interface ResearchedProduct {
  id: string;
  name: string;
  brand: string;
  model: string;
  category: string;
  placedCategory: string;
  description: string;
  image: string;
  specifications: Record<string, string>;
  price: number | null;
  currency: 'NGN';
  priceType: PriceType;
  supplier: string;
  supplierUrl: string;
  sourceUrl: string;
  sourceName: string;
  location: string;
  availabilityStatus: string;
  verificationStatus: VerificationStatus;
  lastVerified: string;
  dateAdded: string;
}

/**
 * Ten industrial equipment categories. `image` is a category illustration /
 * representative image; product-level photography is stored on each product.
 * Category presence does not imply stock, supplier, brand, model, price or
 * availability.
 */
export const CATALOGUE_CATEGORIES = [
  { slug: 'pumps', name: 'Industrial Pumps', summary: 'Centrifugal, submersible, industrial water and chemical transfer pumps.', image: '/images/catalogue/pumps.png' },
  { slug: 'centrifuges-separators', name: 'Centrifuges and Separators', summary: 'Industrial centrifuges, disc-stack separators, decanters and separation systems.', image: '/images/catalogue/centrifuges-separators.png' },
  { slug: 'generators', name: 'Generators', summary: 'Diesel generators, standby power, soundproof sets and generator controls.', image: '/images/catalogue/generators.png' },
  { slug: 'air-compressors', name: 'Air Compressors', summary: 'Industrial air compressors, screw compressors, piston compressors and air receiver tanks.', image: '/images/catalogue/compressors.png' },
  { slug: 'electric-motors', name: 'Electric Motors', summary: 'Industrial electric motors, three-phase motors, heavy-duty motors and motor accessories.', image: '/images/catalogue/electric-motors.png' },
  { slug: 'processing-equipment', name: 'Processing Equipment', summary: 'Industrial mixers, processing machines, vessels and production equipment.', image: '/images/catalogue/processing-equipment.png' },
  { slug: 'water-treatment', name: 'Water Treatment Equipment', summary: 'Water filtration, reverse osmosis, industrial filtration and water treatment pumps.', image: '/images/catalogue/water-treatment.png' },
  { slug: 'electrical-power', name: 'Electrical and Power Equipment', summary: 'Industrial transformers, control panels, distribution equipment and power protection systems.', image: '/images/catalogue/electrical-power.png' },
  { slug: 'material-handling', name: 'Material Handling Equipment', summary: 'Industrial forklifts, lifting equipment, handling systems and industrial transport.', image: '/images/catalogue/material-handling.png' },
  { slug: 'industrial-spare-parts', name: 'Industrial Spare Parts', summary: 'Bearings, mechanical seals, industrial filters, gears and couplings.', image: '/images/catalogue/industrial-spare-parts.png' },
] as const;

export const RESEARCH_CATEGORIES = [
  // Ten HYCOTEX industrial catalogue categories.
  'Industrial Pumps',
  'Centrifuges and Separators',
  'Generators',
  'Air Compressors',
  'Electric Motors',
  'Processing Equipment',
  'Water Treatment Equipment',
  'Electrical and Power Equipment',
  'Material Handling Equipment',
  'Industrial Spare Parts',
  // Existing externally researched categories remain available.
  'Generators and power systems',
  'Centrifugal pumps',
  'Industrial water pumps',
  'Laboratory and industrial centrifuges',
  'Diesel engines',
  'Electric motors',
  'Air compressors',
  'Welding machines',
  'Drilling equipment',
  'Industrial tools and accessories',
  'Mechanical equipment',
  'Spare parts and components',
] as const;

export const CATEGORY_PLACEMENT_MAP: Record<string, string> = {
  // Ten HYCOTEX industrial catalogue categories.
  'Industrial Pumps': 'Industrial Pumps',
  'Centrifuges and Separators': 'Centrifuges and Separators',
  Generators: 'Generators',
  'Air Compressors': 'Air Compressors',
  'Electric Motors': 'Electric Motors',
  'Processing Equipment': 'Processing Equipment',
  'Water Treatment Equipment': 'Water Treatment Equipment',
  'Electrical and Power Equipment': 'Electrical and Power Equipment',
  'Material Handling Equipment': 'Material Handling Equipment',
  'Industrial Spare Parts': 'Industrial Spare Parts',
  // Existing externally researched categories.
  'Generators and power systems': 'Generators',
  'Centrifugal pumps': 'Industrial Pumps',
  'Industrial water pumps': 'Industrial Pumps',
  'Laboratory and industrial centrifuges': 'Centrifuges and Separators',
  'Diesel engines': 'Electrical and Power Equipment',
  'Electric motors': 'Electric Motors',
  'Air compressors': 'Air Compressors',
  'Welding machines': 'Processing Equipment',
  'Drilling equipment': 'Processing Equipment',
  'Industrial tools and accessories': 'Processing Equipment',
  'Mechanical equipment': 'Material Handling Equipment',
  'Spare parts and components': 'Industrial Spare Parts',
};

/**
 * REFERENCE CATALOGUE PRODUCTS
 *
 * Four representative entries per requested category. These are sourcing
 * listings, not verified company stock. Product names/category structure come
 * from the requested equipment reference; no brand, model, SKU, supplier,
 * price, stock, lead time or performance figure is invented. Unknown values
 * remain explicitly “Confirm per unit”. Product images are clearly
 * illustrative representations, not manufacturer photographs or stock proof.
 *
 * Verified company stock stays in `src/data/products.ts`.
 * Externally researched, source-checked items stay in `ResearchedProduct`.
 */
const SUBPRODUCTS: Record<string, { name: string; description: string }[]> = {
  pumps: [
    { name: 'Centrifugal pumps', description: 'Centrifugal pumping equipment; duty point, fluid compatibility, materials, sealing and driver selection are confirmed per application.' },
    { name: 'Submersible pumps', description: 'Submersible pumping equipment; well/sump dimensions, fluid, depth, discharge, power and installation method are confirmed per application.' },
    { name: 'Industrial water pumps', description: 'Industrial water transfer and circulation pumping; duty, suction, water quality, driver and controls are specified per application.' },
    { name: 'Chemical transfer pumps', description: 'Chemical transfer pumping for compatible fluids; wetted materials, seals, duty, containment and site conditions require verified selection.' },
  ],
  'centrifuges-separators': [
    { name: 'Industrial centrifuges', description: 'Industrial centrifugal separation equipment; feed, separation duty, throughput, materials and controls are confirmed per application.' },
    { name: 'Disc-stack separators', description: 'Disc-stack separation systems; fluid, solids/oil content, throughput, cleaning requirements and accessories are verified per duty.' },
    { name: 'Decanter centrifuges', description: 'Decanter centrifuge separation; slurry, throughput, discharge arrangement, drive, controls and maintenance requirements are confirmed per application.' },
    { name: 'Industrial separation systems', description: 'Industrial separation packages; process requirements, equipment scope, controls and support are scoped against the actual fluid and duty.' },
  ],
  generators: [
    { name: 'Diesel generators', description: 'Diesel generator sets; load profile, voltage/frequency, fuel, starting, exhaust, acoustic and changeover requirements are confirmed per project.' },
    { name: 'Industrial standby generators', description: 'Standby generator systems; connected load, starting requirements, runtime, changeover, fuel and protection are sized per facility.' },
    { name: 'Soundproof generators', description: 'Acoustic generator enclosures/packages; noise requirement, access, ventilation, fuel, exhaust and site constraints are verified per application.' },
    { name: 'Generator control systems', description: 'Generator control and monitoring equipment; starting, protection, changeover, communications and integration are specified per installation.' },
  ],
  'air-compressors': [
    { name: 'Industrial air compressors', description: 'Industrial air compression equipment; pressure, flow, duty cycle, air quality, receiver and power requirements are confirmed per application.' },
    { name: 'Screw compressors', description: 'Screw-compressor packages; duty, pressure, air quality, cooling, controls and accessories are selected against the actual demand profile.' },
    { name: 'Piston compressors', description: 'Piston-compressor equipment; pressure, flow, duty cycle, receiver, drive and installation requirements are confirmed per application.' },
    { name: 'Air receiver tanks', description: 'Compressed-air receiver tanks; capacity, pressure rating, material, connection, drainage and certification are verified before supply.' },
  ],
  'electric-motors': [
    { name: 'Industrial electric motors', description: 'Industrial electric motor equipment; power, speed, duty, enclosure, mounting, supply and starting method are confirmed per driven load.' },
    { name: 'Three-phase motors', description: 'Three-phase electric motors; voltage/frequency, frame, mounting, duty, enclosure and starting requirements are verified against site supply.' },
    { name: 'Heavy-duty motors', description: 'Heavy-duty electric motor equipment; load, duty cycle, ambient, enclosure, mounting and protection are confirmed per application.' },
    { name: 'Motor accessories', description: 'Motor accessories and controls; frame compatibility, mounting, protection, coupling and integration are verified per motor and duty.' },
  ],
  'processing-equipment': [
    { name: 'Industrial mixers', description: 'Industrial mixing equipment; vessel, process, material, capacity, agitator selection and controls are confirmed per application.' },
    { name: 'Processing machines', description: 'Industrial processing machinery; process duty, materials, throughput, utilities, controls and safety scope are specified per application.' },
    { name: 'Industrial vessels', description: 'Industrial process vessels; duty, materials, pressure/temperature, connections, access and certification requirements are verified before supply.' },
    { name: 'Production equipment', description: 'Production equipment for industrial processes; scope, capacity, utilities, controls, installation and support are scoped per project.' },
  ],
  'water-treatment': [
    { name: 'Water filtration systems', description: 'Water filtration systems; water quality, contaminants, flow, pressure, recovery, maintenance and controls are confirmed per application.' },
    { name: 'Reverse osmosis systems', description: 'Reverse-osmosis water treatment systems; feed water, output requirement, pressure, recovery, chemicals, controls and accessories are verified per project.' },
    { name: 'Industrial filtration units', description: 'Industrial filtration units; media, contaminants, flow, pressure, backwash/cleaning and maintenance requirements are confirmed per application.' },
    { name: 'Water treatment pumps', description: 'Water-treatment pumping equipment; duty, water chemistry, pressure, flow, materials, sealing and controls are verified per system.' },
  ],
  'electrical-power': [
    { name: 'Industrial transformers', description: 'Industrial transformer equipment; rating, voltage, phase, cooling, enclosure, protection and installation are verified per application.' },
    { name: 'Electrical control panels', description: 'Electrical control panels; function, schematics, protection, enclosure, environment, integration and safety requirements are confirmed per project.' },
    { name: 'Distribution equipment', description: 'Electrical distribution equipment; rating, configuration, protection, enclosure, installation and local requirements are verified per project.' },
    { name: 'Power protection systems', description: 'Power protection systems; protection coordination, rating, integration, enclosure and safety requirements are confirmed per installation.' },
  ],
  'material-handling': [
    { name: 'Industrial forklifts', description: 'Industrial forklift equipment; load, mast, power, environment, operator access and site requirements are confirmed per application.' },
    { name: 'Lifting equipment', description: 'Industrial lifting equipment; load, reach, rating, mounting, controls and safety requirements are verified before supply.' },
    { name: 'Handling systems', description: 'Material-handling systems; workflow, load, rate, layout, integration, safety and support are scoped per facility.' },
    { name: 'Industrial transport equipment', description: 'Industrial transport equipment; load, environment, power, route, safety and integration requirements are confirmed per application.' },
  ],
  'industrial-spare-parts': [
    { name: 'Bearings', description: 'Industrial bearings; positive identification, measured dimensions, load, speed, lubrication and operating conditions are required before a part is offered.' },
    { name: 'Mechanical seals', description: 'Mechanical seals; equipment make/model, drawing or measured details, fluid, pressure, temperature and material requirements require verification.' },
    { name: 'Industrial filters', description: 'Industrial filters and elements; equipment model, contaminant, size, pressure, temperature, flow and service interval require verification.' },
    { name: 'Gears and couplings', description: 'Gears and couplings; positive identification, measured details, rating, alignment, lubrication and operating conditions require verification.' },
  ],
};

const CATEGORY_DETAILS: Record<string, { applications: string[]; accessories: string[]; specifications: { label: string; value: string }[] }> = {
  pumps: {
    applications: ['Water transfer and circulation', 'Process and utility duties', 'Chemical transfer where fluid compatibility is verified', 'Industrial plant and construction applications'],
    accessories: ['Suction/discharge fittings', 'Seals and seal support', 'Baseplate and coupling guard', 'Motor controls', 'Instrumentation', 'Spares kit'],
    specifications: [
      { label: 'Flow rate', value: 'Confirm per unit' },
      { label: 'Head / pressure', value: 'Confirm per unit' },
      { label: 'Fluid, temperature and solids', value: 'Confirm per unit' },
      { label: 'Casing / wetted materials', value: 'Confirm per unit' },
      { label: 'Seal arrangement', value: 'Confirm per unit' },
      { label: 'Driver, voltage and controls', value: 'Confirm per unit' },
    ],
  },
  'centrifuges-separators': {
    applications: ['Solid/liquid separation', 'Oil/water separation', 'Slurry processing', 'Industrial liquid clarification', 'Processing plant duties'],
    accessories: ['Feed pumps', 'Discharge connections', 'CIP cleaning accessories', 'Control panel', 'Instrumentation', 'Spares kit'],
    specifications: [
      { label: 'Separation duty', value: 'Confirm per unit' },
      { label: 'Feed and throughput', value: 'Confirm per unit' },
      { label: 'Fluid and solids content', value: 'Confirm per unit' },
      { label: 'Bowl / wetted materials', value: 'Confirm per unit' },
      { label: 'Discharge arrangement', value: 'Confirm per unit' },
      { label: 'Drive, controls and utilities', value: 'Confirm per unit' },
    ],
  },
  generators: {
    applications: ['Standby power', 'Prime power', 'Industrial facilities', 'Construction and remote sites', 'Critical equipment backup'],
    accessories: ['Changeover switch', 'Control panel', 'Fuel tank', 'Exhaust system', 'Cooling system', 'Battery charger', 'Spares kit'],
    specifications: [
      { label: 'Power rating', value: 'Confirm per unit' },
      { label: 'Voltage, phase and frequency', value: 'Confirm per unit' },
      { label: 'Load and starting profile', value: 'Confirm per unit' },
      { label: 'Fuel and autonomy', value: 'Confirm per unit' },
      { label: 'Acoustic and exhaust requirements', value: 'Confirm per unit' },
      { label: 'Protection and changeover', value: 'Confirm per unit' },
    ],
  },
  'air-compressors': {
    applications: ['Workshop and plant air', 'Pneumatic tools and controls', 'Process air', 'Instrument air', 'Industrial production systems'],
    accessories: ['Air receiver', 'Dryer', 'Filters', 'Regulators', 'Drains', 'Instrumentation', 'Spares kit'],
    specifications: [
      { label: 'Required pressure and flow', value: 'Confirm per unit' },
      { label: 'Duty cycle and demand', value: 'Confirm per unit' },
      { label: 'Air quality', value: 'Confirm per unit' },
      { label: 'Receiver and storage', value: 'Confirm per unit' },
      { label: 'Power supply', value: 'Confirm per unit' },
      { label: 'Noise and installation', value: 'Confirm per unit' },
    ],
  },
  'electric-motors': {
    applications: ['Pump and fan drives', 'Conveyor and process drives', 'Workshop machinery', 'Industrial production equipment', 'Replacement and upgrade work'],
    accessories: ['Motor controls', 'Starter', 'Variable-frequency drive', 'Coupling', 'Brake', 'Heater', 'Spares kit'],
    specifications: [
      { label: 'Power and speed', value: 'Confirm per unit' },
      { label: 'Voltage, phase and frequency', value: 'Confirm per unit' },
      { label: 'Frame, mounting and enclosure', value: 'Confirm per unit' },
      { label: 'Duty and ambient', value: 'Confirm per unit' },
      { label: 'Starting method', value: 'Confirm per unit' },
      { label: 'Protection', value: 'Confirm per unit' },
    ],
  },
  'processing-equipment': {
    applications: ['Industrial processing', 'Production lines', 'Mixing and batching', 'Process vessels and packaging', 'Large-scale manufacturing'],
    accessories: ['Controls', 'Instrumentation', 'Feed equipment', 'Discharge equipment', 'CIP cleaning accessories', 'Safety accessories', 'Spares kit'],
    specifications: [
      { label: 'Process duty', value: 'Confirm per unit' },
      { label: 'Capacity / throughput', value: 'Confirm per unit' },
      { label: 'Materials', value: 'Confirm per unit' },
      { label: 'Utilities', value: 'Confirm per unit' },
      { label: 'Controls', value: 'Confirm per unit' },
      { label: 'Connections and installation', value: 'Confirm per unit' },
    ],
  },
  'water-treatment': {
    applications: ['Potable water preparation', 'Industrial process water', 'Wastewater treatment', 'Cooling tower water', 'Boiler feed where applicable'],
    accessories: ['Pre-filtration', 'Dosing equipment', 'Feed pumps', 'Instrumentation', 'Control panel', 'CIP accessories', 'Spares kit'],
    specifications: [
      { label: 'Feed water quality', value: 'Confirm per unit' },
      { label: 'Flow and pressure', value: 'Confirm per unit' },
      { label: 'Output requirement', value: 'Confirm per unit' },
      { label: 'Recovery / efficiency', value: 'Confirm per unit' },
      { label: 'Media / membrane', value: 'Confirm per unit' },
      { label: 'Controls and maintenance', value: 'Confirm per unit' },
    ],
  },
  'electrical-power': {
    applications: ['Industrial facilities', 'Power distribution', 'Control and protection systems', 'Standby power integration', 'Process automation'],
    accessories: ['Protection devices', 'Control accessories', 'Wiring', 'Enclosure', 'Labelling', 'Instrumentation', 'Spares kit'],
    specifications: [
      { label: 'Rating', value: 'Confirm per unit' },
      { label: 'Voltage, phase and frequency', value: 'Confirm per unit' },
      { label: 'Configuration', value: 'Confirm per unit' },
      { label: 'Protection coordination', value: 'Confirm per unit' },
      { label: 'Enclosure / environment', value: 'Confirm per unit' },
      { label: 'Integration and safety', value: 'Confirm per unit' },
    ],
  },
  'material-handling': {
    applications: ['Warehousing', 'Manufacturing', 'Loading and unloading', 'Internal transport', 'Site material movement', 'Large-scale industrial operations'],
    accessories: ['Forks / attachments', 'Lifting accessories', 'Controls', 'Safety accessories', 'Maintenance kit', 'Spares kit'],
    specifications: [
      { label: 'Load capacity', value: 'Confirm per unit' },
      { label: 'Reach / dimensions', value: 'Confirm per unit' },
      { label: 'Power and operation', value: 'Confirm per unit' },
      { label: 'Environment', value: 'Confirm per unit' },
      { label: 'Attachments', value: 'Confirm per unit' },
      { label: 'Safety and integration', value: 'Confirm per unit' },
    ],
  },
  'industrial-spare-parts': {
    applications: ['Pump and motor overhaul', 'Wear-part replacement', 'Bearing and seal renewal', 'Industrial maintenance', 'Equipment upgrades'],
    accessories: ['Matched replacement part', 'Maintenance kit', 'Lubrication accessories', 'Seal support', 'Alignment tools'],
    specifications: [
      { label: 'Positive identification', value: 'Confirm before supply' },
      { label: 'Equipment make / model', value: 'Confirm before supply' },
      { label: 'Measured dimensions', value: 'Confirm before supply' },
      { label: 'Material and duty', value: 'Confirm before supply' },
      { label: 'Quantity required', value: 'Confirm per order' },
      { label: 'Delivery location', value: 'Confirm per order' },
    ],
  },
};

function slugify(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function artForCategory(categorySlug: string): EquipmentArtKey {
  switch (categorySlug) {
    case 'pumps': return 'pump';
    case 'centrifuges-separators': return 'machinery';
    case 'generators': return 'generator';
    case 'air-compressors':
    case 'compressors': return 'compressor';
    case 'electric-motors':
    case 'industrial-motors': return 'motor';
    case 'processing-equipment': return 'machinery';
    case 'water-treatment': return 'water';
    case 'electrical-power': return 'valve';
    case 'material-handling': return 'machinery';
    case 'industrial-spare-parts': return 'spares';
    default: return 'machinery';
  }
}

export const catalogueProducts: CatalogueProduct[] = CATALOGUE_CATEGORIES.flatMap((category) => {
  const details = CATEGORY_DETAILS[category.slug];
  return (SUBPRODUCTS[category.slug] ?? []).map((item) => {
    // Prefixed slugs keep reference products distinct from legacy sourcing
    // profiles (e.g. `pumps-centrifugal-pumps` vs `centrifugal-pumps`).
    const slug = `${category.slug}-${slugify(item.name)}`;
    return {
      id: `reference-${category.slug}-${slug}`,
      slug,
      name: item.name,
      sku: '',
      categorySlug: category.slug,
      categoryName: category.name,
      description: `${item.description} Price, availability, brand, model and technical values require verification; Request a Quote.`,
      images: [
        {
          id: `${slug}-image`,
          url: CATEGORY_STUDIO_IMAGE[category.slug] ?? `/images/equipment/${slug}.svg`,
          alt: `Representative industrial equipment image for ${item.name}; illustrates equipment type only and is not a specific stock item, manufacturer image or HYCOTEX-supplied photo`,
          type: 'illustrative',
        },
      ],
      specifications: [
        { label: 'Equipment type', value: item.name },
        ...details.specifications,
      ],
      pricingStatus: 'quotation',
      sourceType: 'reference_catalogue',
      verificationStatus: 'unverified',
      applications: details.applications,
      accessories: details.accessories,
      // No brand/model/SKU/price/stock is populated without verified evidence.
    };
  });
});

/** Convert a real product to the existing advisor/sourcing-profile shape. */
export function productToProfile(product: Product): EquipmentProfile {
  const related = catalogueProducts
    .filter((p) => p.categorySlug === product.categorySlug && p.slug !== product.slug)
    .slice(0, 3)
    .map((p) => p.slug);
  return {
    slug: product.slug,
    name: product.name,
    categoryName: product.categoryName ?? product.categorySlug,
    art: artForCategory(product.categorySlug),
    headline: 'Request a Quote; confirm the actual unit and duty.',
    overview: product.description ?? 'Industrial equipment sourced per application; technical values are confirmed before quotation.',
    applications: product.applications ?? [],
    specificationVariables: product.specifications.map((s) => s.label),
    related,
  };
}

export function findCatalogueProduct(slugOrName: string): CatalogueProduct | undefined {
  const normalise = (value: string) => value.trim().toLowerCase();
  const key = normalise(slugOrName);
  return catalogueProducts.find((p) => normalise(p.slug) === key || normalise(p.name) === key);
}

const APPROVED_KEY = 'hycotex_approved_products_v1';
const QUEUE_KEY = 'hycotex_research_queue_v1';

export function loadApprovedProducts(): ResearchedProduct[] {
  try {
    const raw = localStorage.getItem(APPROVED_KEY);
    return raw ? (JSON.parse(raw) as ResearchedProduct[]) : [];
  } catch {
    return [];
  }
}

export function saveApprovedProducts(items: ResearchedProduct[]): void {
  try {
    localStorage.setItem(APPROVED_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}

export function loadResearchQueue(): ResearchedProduct[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    return raw ? (JSON.parse(raw) as ResearchedProduct[]) : [];
  } catch {
    return [];
  }
}

export function saveResearchQueue(items: ResearchedProduct[]): void {
  try {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}

export function isDuplicateProduct(
  candidate: Pick<ResearchedProduct, 'name' | 'brand' | 'model'>,
  existing: ResearchedProduct[],
): boolean {
  const norm = (s: string) => s.trim().toLowerCase();
  return existing.some(
    (p) =>
      norm(p.name) === norm(candidate.name) &&
      norm(p.brand) === norm(candidate.brand) &&
      norm(p.model) === norm(candidate.model),
  );
}

export const equipmentProfiles: EquipmentProfile[] = [
  {
    slug: 'centrifugal-pumps',
    name: 'Centrifugal pumps',
    categoryName: 'Pumps & centrifugal machines',
    art: 'pump',
    headline: 'The workhorse of process transfer.',
    overview:
      'End-suction and process centrifugal pumps for moving water, process fluids and light slurries. Selection starts with the duty point, the fluid and the installation — not with a stock number.',
    applications: ['Water transfer and circulation', 'Process and utility duties', 'Cooling and heating circuits', 'Tank and reservoir transfer'],
    specificationVariables: ['Flow rate and head', 'Fluid type, temperature and solids', 'Casing and wetted materials', 'Seal arrangement', 'Motor supply and enclosure', 'Installation and coupling arrangement'],
    related: ['industrial-water-pumps', 'multistage-pumps', 'mechanical-and-spares'],
    image: '/images/profiles/centrifugal-pumps.webp',
    imageAlt: 'Illustrative photograph of a blue centrifugal pump set on a steel base frame',
    viewer: true,
  },
  {
    slug: 'industrial-water-pumps',
    name: 'Industrial water pumps',
    categoryName: 'Pumps & centrifugal machines',
    art: 'water',
    headline: 'Water, moved to the duty.',
    overview:
      'Pumping equipment for water supply, circulation and transfer in industrial and construction settings. The pump, driver and controls are matched to the site conditions and the required operating point.',
    applications: ['Plant water supply', 'Booster and circulation duties', 'Construction water transfer', 'Reservoir and tank filling'],
    specificationVariables: ['Duty flow and pressure', 'Suction conditions', 'Water quality', 'Duty cycle', 'Driver and control method', 'Pipework connection sizes'],
    related: ['centrifugal-pumps', 'submersible-pumps', 'valves-and-fittings'],
    image: '/images/profiles/industrial-water-pumps.webp',
    imageAlt: 'Illustrative photograph of a blue end-suction water pump close-coupled to an electric motor',
  },
  {
    slug: 'submersible-pumps',
    name: 'Submersible pumps',
    categoryName: 'Pumps & centrifugal machines',
    art: 'submersible',
    headline: 'Built to work below the surface.',
    overview:
      'Pumps designed to operate submerged in the fluid they handle. Correct selection depends on the well or sump geometry, the fluid and how the unit will be installed and maintained.',
    applications: ['Borehole and well supply', 'Sump and drainage duties', 'Site dewatering', 'Wastewater transfer'],
    specificationVariables: ['Borehole or sump dimensions', 'Flow and head', 'Fluid and solids content', 'Motor voltage and phase', 'Discharge connection', 'Installation depth and method'],
    related: ['industrial-water-pumps', 'industrial-motors', 'mechanical-and-spares'],
    image: '/images/profiles/submersible-pumps.webp',
    imageAlt: 'Illustrative photograph of stainless-steel submersible pumps operating in water',
  },
  {
    slug: 'multistage-pumps',
    name: 'Multistage pumps',
    categoryName: 'Pumps & centrifugal machines',
    art: 'multistage',
    headline: 'Higher pressure, compact footprint.',
    overview:
      'Multi-stage pumping equipment for duties that need more pressure than a single stage can deliver efficiently. Stage count and materials are selected against the actual operating envelope.',
    applications: ['High-pressure water supply', 'Boiler feed and process duties', 'Reverse-osmosis feed', 'Pressure boosting'],
    specificationVariables: ['Operating pressure and flow', 'Fluid temperature and chemistry', 'Stage and material configuration', 'Shaft seal arrangement', 'Driver sizing', 'Control and protection requirements'],
    related: ['centrifugal-pumps', 'industrial-water-pumps', 'industrial-motors'],
    image: '/images/profiles/multistage-pumps.webp',
    imageAlt: 'Illustrative photograph of a horizontal multistage pump with a ribbed electric motor',
  },
  {
    slug: 'industrial-motors',
    name: 'Industrial motors',
    categoryName: 'Drives & power',
    art: 'motor',
    headline: 'The drive behind the duty.',
    overview:
      'Electric motors for industrial drives and pump packages. Frame, enclosure, mounting and starting method are selected to match the driven equipment and the site supply.',
    applications: ['Pump and fan drives', 'Conveyor and process drives', 'Workshop machinery', 'Replacement and upgrade work'],
    specificationVariables: ['Power and speed', 'Supply voltage, phase and frequency', 'Frame and mounting arrangement', 'Enclosure and cooling', 'Starting method', 'Duty and ambient conditions'],
    related: ['centrifugal-pumps', 'generators', 'mechanical-and-spares'],
    image: '/images/profiles/industrial-motors.webp',
    imageAlt: 'Illustrative photograph of a blue industrial electric motor with a keyed shaft',
  },
  {
    slug: 'compressors',
    name: 'Compressors',
    categoryName: 'Air & gas systems',
    art: 'compressor',
    headline: 'Air and gas, under control.',
    overview:
      'Compressed-air and gas compression equipment for industrial use. The required pressure, flow profile and air quality determine the compressor type, receiver and treatment package.',
    applications: ['Workshop and plant air', 'Pneumatic tools and controls', 'Process air', 'Instrument air systems'],
    specificationVariables: ['Required pressure and flow', 'Duty cycle and demand profile', 'Air quality and treatment', 'Receiver and storage', 'Power supply', 'Noise and installation constraints'],
    related: ['industrial-motors', 'valves-and-fittings', 'mechanical-and-spares'],
    image: '/images/profiles/compressors.webp',
    imageAlt: 'Illustrative photograph of a piston air compressor with receiver tank and pressure gauge',
  },
  {
    slug: 'generators',
    name: 'Generators',
    categoryName: 'Drives & power',
    art: 'generator',
    headline: 'Power that stays on.',
    overview:
      'Standby and prime-power generator sets. Sizing considers the real load profile, starting currents, fuel storage, exhaust and the space available — not just a headline kVA figure.',
    applications: ['Standby power for facilities', 'Prime power on site', 'Construction and remote works', 'Critical equipment backup'],
    specificationVariables: ['Connected and starting loads', 'Standby or prime duty', 'Voltage and frequency', 'Fuel storage and autonomy', 'Exhaust and acoustic requirements', 'Changeover and protection'],
    related: ['industrial-motors', 'construction-machinery', 'mechanical-and-spares'],
    image: '/images/profiles/generators.webp',
    imageAlt: 'Illustrative photograph of a yellow sound-attenuated diesel generator set',
  },
  {
    slug: 'valves-and-fittings',
    name: 'Valves & pipe fittings',
    categoryName: 'Flow control',
    art: 'valve',
    headline: 'Control at every connection.',
    overview:
      'Valves, flanges and pipework fittings for isolating, regulating and connecting industrial systems. Pressure class, material and connection standard are confirmed against the line.',
    applications: ['Isolation and shutdown', 'Flow regulation', 'Pump and manifold connections', 'Maintenance and modification work'],
    specificationVariables: ['Line size and pressure class', 'Fluid and temperature', 'Valve type and actuation', 'Body and trim material', 'Connection standard', 'Operating environment'],
    related: ['centrifugal-pumps', 'compressors', 'mechanical-and-spares'],
    image: '/images/profiles/valves-and-fittings.webp',
    imageAlt: 'Illustrative photograph of flanged gate, globe and ball valves',
  },
  {
    slug: 'construction-machinery',
    name: 'Construction machinery',
    categoryName: 'Construction & site',
    art: 'machinery',
    headline: 'Equipment for the work in front of you.',
    overview:
      'Construction and engineering machinery sourced against a defined scope of work. Attachments, capacity and site logistics are agreed before supply, hire or support is arranged.',
    applications: ['Site preparation and earthworks', 'Material handling', 'Concrete and structural works', 'Infrastructure projects'],
    specificationVariables: ['Scope and working method', 'Required capacity and reach', 'Site access and ground conditions', 'Operator and support requirements', 'Transport and mobilisation', 'Maintenance and spares plan'],
    related: ['generators', 'industrial-motors', 'mechanical-and-spares'],
    image: '/images/profiles/construction-machinery.webp',
    imageAlt: 'Illustrative photograph of a tracked hydraulic excavator on an earthworks site',
  },
  {
    slug: 'mechanical-and-spares',
    name: 'Mechanical equipment & spares',
    categoryName: 'Parts & support',
    art: 'spares',
    headline: 'The right part, identified correctly.',
    overview:
      'Mechanical equipment and replacement parts for pumps, motors and industrial machinery. A positive identification — nameplate, drawing or measured dimensions — comes before any part is offered.',
    applications: ['Pump and motor overhaul', 'Wear-part replacement', 'Bearing and seal renewal', 'Equipment upgrades'],
    specificationVariables: ['Equipment make and model', 'Nameplate or drawing reference', 'Measured dimensions', 'Material and duty', 'Quantity required', 'Urgency and delivery location'],
    related: ['centrifugal-pumps', 'industrial-motors', 'valves-and-fittings'],
    image: '/images/profiles/mechanical-and-spares.webp',
    imageAlt: 'Illustrative photograph of bearings, seals, an impeller and machined pump spares',
  },
];

export const profileBySlug = Object.fromEntries(equipmentProfiles.map((p) => [p.slug, p])) as Record<string, EquipmentProfile>;

/** Unified advisor/search view over legacy sourcing profiles and reference products. */
export const allProfiles: EquipmentProfile[] = [
  ...equipmentProfiles,
  ...catalogueProducts.map(productToProfile),
];

export const featuredProfiles = [
  'centrifugal-pumps',
  'industrial-motors',
  'valves-and-fittings',
  'generators',
  'compressors',
  'construction-machinery',
].map((slug) => profileBySlug[slug]);

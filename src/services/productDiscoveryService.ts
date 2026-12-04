import { CATEGORY_PLACEMENT_MAP } from '@/data/equipment';
import type { PriceType, ResearchedProduct } from '@/data/equipment';

const SEARCH_ENDPOINT = (import.meta.env.VITE_SEARCH_ENDPOINT as string | undefined)?.trim() || '';

export const isLiveSearchConfigured = Boolean(SEARCH_ENDPOINT);

export interface DiscoveryResult {
  products: ResearchedProduct[];
  mode: 'live' | 'unconfigured';
  message: string;
}

/**
 * Discovers real industrial products from Nigerian suppliers via a configured
 * server-side search endpoint (VITE_SEARCH_ENDPOINT). Never fabricates products
 * or Nigerian prices when no search provider is connected.
 */
export async function discoverProductsForCategory(category: string): Promise<DiscoveryResult> {
  if (!SEARCH_ENDPOINT) {
    return {
      products: [],
      mode: 'unconfigured',
      message:
        'Live Nigerian supplier web search is not connected yet (VITE_SEARCH_ENDPOINT is not set). You can still add verified supplier listings manually below for review and catalogue placement.',
    };
  }

  const res = await fetch(SEARCH_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ category, country: 'NG', currency: 'NGN' }),
  });

  if (!res.ok) {
    throw new Error(`Search provider returned ${res.status}`);
  }

  const data = (await res.json()) as { products?: ResearchedProduct[] };
  return {
    products: data.products ?? [],
    mode: 'live',
    message: `Discovered ${data.products?.length ?? 0} product(s) for ${category}.`,
  };
}

export function createManualResearchEntry(input: {
  name: string;
  brand: string;
  model: string;
  category: string;
  description: string;
  image?: string;
  price?: number | null;
  priceType: PriceType;
  supplier: string;
  supplierUrl: string;
  location: string;
  availabilityStatus?: string;
}): ResearchedProduct {
  const today = new Date().toISOString().slice(0, 10);
  return {
    id: `prod-${Date.now()}`,
    name: input.name.trim(),
    brand: input.brand.trim(),
    model: input.model.trim(),
    category: input.category,
    placedCategory: CATEGORY_PLACEMENT_MAP[input.category] ?? input.category,
    description: input.description.trim(),
    image: input.image?.trim() || '',
    specifications: {},
    price: input.price ?? null,
    currency: 'NGN',
    priceType: input.priceType,
    supplier: input.supplier.trim(),
    supplierUrl: input.supplierUrl.trim(),
    sourceUrl: input.supplierUrl.trim(),
    sourceName: input.supplier.trim(),
    location: input.location.trim(),
    availabilityStatus: input.availabilityStatus?.trim() || 'Confirm with supplier',
    verificationStatus: input.price ? 'pending' : 'needs_verification',
    lastVerified: today,
    dateAdded: today,
  };
}

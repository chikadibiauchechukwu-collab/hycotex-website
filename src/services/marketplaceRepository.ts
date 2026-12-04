import { MARKETPLACE_CATEGORIES, MARKETPLACE_SOURCING_PRODUCTS } from '@/data/marketplace';
import { catalogueProducts, loadApprovedProducts } from '@/data/equipment';
import type { ResearchedProduct } from '@/data/equipment';
import { products as verifiedCompanyProducts } from '@/data/products';
import type { MarketplaceCategory, Product } from '@/types';

const categoryBySlug = new Map<string, MarketplaceCategory>(
  MARKETPLACE_CATEGORIES.map((c) => [c.slug, c]),
);

/**
 * Resolves any category slug, display name, or legacy category alias to one of
 * the 8 canonical marketplace category slugs (or empty string if unmatched).
 */
export function resolveMarketplaceCategorySlug(input?: string | null): string {
  const raw = (input ?? '').trim().toLowerCase();
  if (!raw) return '';

  for (const cat of MARKETPLACE_CATEGORIES) {
    if (cat.slug === raw || cat.name.toLowerCase() === raw) return cat.slug;
    if (cat.legacySlugs?.some((s) => s.toLowerCase() === raw)) return cat.slug;
    if (cat.legacyCategoryNames?.some((n) => n.toLowerCase() === raw)) return cat.slug;
  }

  // Fuzzy keyword fallback for externally researched category labels
  if (raw.includes('multistage') || raw.includes('water treatment')) return 'multistage-pumps';
  if (raw.includes('pump')) return 'centrifugal-pumps';
  if (raw.includes('motor')) return 'industrial-motors';
  if (raw.includes('generator') || raw.includes('electrical') || raw.includes('power')) return 'diesel-generators';
  if (raw.includes('compressor')) return 'air-compressors';
  if (raw.includes('valve') || raw.includes('fitting')) return 'valves-and-fittings';
  if (raw.includes('construction') || raw.includes('handling') || raw.includes('processing')) return 'construction-machinery';
  if (raw.includes('spare') || raw.includes('seal') || raw.includes('bearing') || raw.includes('centrifuge')) {
    return 'mechanical-and-spares';
  }
  return '';
}

function researchedToProduct(item: ResearchedProduct): Product {
  const categorySlug =
    resolveMarketplaceCategorySlug(item.placedCategory) ||
    resolveMarketplaceCategorySlug(item.category) ||
    'mechanical-and-spares';
  const category = categoryBySlug.get(categorySlug);
  const slugBase = item.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const slug = `researched-${slugBase}-${item.id.slice(-6)}`;
  const hasPrice = typeof item.price === 'number' && Number.isFinite(item.price) && item.price > 0;
  const isConfirmed =
    hasPrice &&
    (item.verificationStatus === 'verified' || item.verificationStatus === 'approved') &&
    item.priceType === 'Supplier Listed Price';

  const specs = Object.entries(item.specifications ?? {}).map(([label, value]) => ({
    label,
    value,
  }));
  if (item.supplier) specs.unshift({ label: 'Verified supplier', value: `${item.supplier} (${item.location || 'Nigeria'})` });

  const fallbackImg = category?.image ?? '/images/profiles/mechanical-and-spares.webp';

  return {
    id: item.id,
    slug,
    name: item.name,
    sku: '',
    categorySlug,
    categoryName: category?.name ?? item.placedCategory,
    brand: item.brand || undefined,
    modelNumber: item.model || undefined,
    description: item.description || `${item.name} sourced via ${item.supplier} (${item.location || 'Nigeria'}).`,
    images: [
      {
        id: `${item.id}-img`,
        url: item.image || fallbackImg,
        alt: `${item.name} — ${item.image ? 'supplier listing photograph' : 'illustrative category photograph'}`,
        type: item.image ? 'manufacturer' : 'illustrative',
        attribution:
          item.image && item.brand
            ? { brand: item.brand, model: item.model || item.name }
            : undefined,
      },
    ],
    specifications:
      specs.length > 0
        ? specs
        : [{ label: 'Source status', value: 'Verified Nigerian supplier listing' }],
    pricingStatus: hasPrice ? (isConfirmed ? 'confirmed' : 'needs_confirmation') : 'quotation',
    priceNgn: hasPrice ? item.price ?? undefined : undefined,
    priceVerifiedAt: hasPrice ? item.lastVerified : undefined,
    availabilityVerified: false,
    applications: ['Nigerian industrial & plant operations'],
    accessories: ['Confirm scope & accessories with HYCOTEX prior to purchase'],
    sourceType: 'externally_researched',
    verificationStatus: item.verificationStatus,
    supplier: item.supplier,
    location: item.location,
    sourceUrl: item.sourceUrl || item.supplierUrl || undefined,
  };
}

/**
 * Centralized Marketplace Repository.
 *
 * Isolates all catalogue queries behind clean functions so Phase 5/6 Supabase
 * integration only replaces this module rather than rewriting Marketplace UI.
 */
export function listMarketplaceCategories(): MarketplaceCategory[] {
  return MARKETPLACE_CATEGORIES;
}

export function listMarketplaceProducts(): Product[] {
  const verifiedStock = verifiedCompanyProducts
    .filter((p) => !p.archived)
    .map((p) => {
      const catSlug = resolveMarketplaceCategorySlug(p.categorySlug) || p.categorySlug;
      return {
        ...p,
        categorySlug: catSlug,
        categoryName: categoryBySlug.get(catSlug)?.name ?? p.categoryName,
        sourceType: p.sourceType ?? ('verified_company_stock' as const),
      };
    });

  const researched = loadApprovedProducts().map(researchedToProduct);

  return [...verifiedStock, ...researched, ...MARKETPLACE_SOURCING_PRODUCTS];
}

export interface CategoryStats {
  totalCount: number;
  verifiedCount: number;
}

export function getCategoryStats(products: Product[]): Record<string, CategoryStats> {
  const stats: Record<string, CategoryStats> = {};
  for (const cat of MARKETPLACE_CATEGORIES) {
    stats[cat.slug] = { totalCount: 0, verifiedCount: 0 };
  }
  for (const product of products) {
    const bucket = stats[product.categorySlug];
    if (!bucket) continue;
    bucket.totalCount += 1;
    if (
      product.sourceType === 'verified_company_stock' ||
      product.sourceType === 'externally_researched'
    ) {
      bucket.verifiedCount += 1;
    }
  }
  return stats;
}

export function getMarketplaceProductBySlug(slug: string): Product | undefined {
  const key = slug.trim().toLowerCase();
  if (!key) return undefined;

  const all = listMarketplaceProducts();
  const exact = all.find((p) => p.slug.toLowerCase() === key);
  if (exact) return exact;

  // Legacy reference-catalogue entries (e.g. pumps-centrifugal-pumps)
  const legacyRef = catalogueProducts.find((p) => p.slug.toLowerCase() === key && !p.archived);
  if (legacyRef) {
    const mappedCat = resolveMarketplaceCategorySlug(legacyRef.categorySlug) || legacyRef.categorySlug;
    return {
      ...legacyRef,
      categorySlug: mappedCat,
      categoryName: categoryBySlug.get(mappedCat)?.name ?? legacyRef.categoryName,
      viewer: legacyRef.slug.includes('centrifugal-pumps'),
    };
  }

  // Category-slug fallback (e.g. /products/diesel-generators or /products/air-compressors)
  const resolvedCat = resolveMarketplaceCategorySlug(key);
  if (resolvedCat) {
    return all.find((p) => p.categorySlug === resolvedCat);
  }

  return undefined;
}

export function getRelatedMarketplaceProducts(product: Product, limit = 3): Product[] {
  const all = listMarketplaceProducts();
  const sameCategory = all.filter(
    (p) => p.categorySlug === product.categorySlug && p.slug !== product.slug,
  );
  if (sameCategory.length >= limit) return sameCategory.slice(0, limit);
  const others = all.filter(
    (p) => p.categorySlug !== product.categorySlug && p.slug !== product.slug,
  );
  return [...sameCategory, ...others].slice(0, limit);
}

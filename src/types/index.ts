/** Domain types. These will be replaced by generated Supabase types in Phase 3. */

/**
 * Trust classification for every product image.
 * - actual: a photograph of equipment HYCOTEX actually holds or supplied.
 * - manufacturer: an image supplied by the manufacturer (brand + model must be credited).
 * - illustrative: a generic category picture that is NOT a specific item in stock.
 */
export type ImageType = 'actual' | 'manufacturer' | 'illustrative';

export interface ProductImage {
  id: string;
  url: string;
  alt: string;
  type: ImageType;
  /** Required when type === 'manufacturer'. */
  attribution?: {
    brand: string;
    model: string;
  };
  /** Source/licence credit for openly licensed photographs. */
  credit?: {
    author: string;
    license: string;
    licenseUrl: string;
    sourceUrl: string;
  };
}

/**
 * Pricing states:
 * - confirmed: a price HYCOTEX has verified; shows the verification date.
 * - needs_confirmation: a price on file that must be re-confirmed before buying.
 * - quotation: no public price; customer requests a quotation.
 */
export type PricingStatus = 'confirmed' | 'needs_confirmation' | 'quotation';

export type StockStatus = 'in_stock' | 'limited' | 'out_of_stock' | 'on_order';

/**
 * Where a product record comes from. `products.ts` remains the verified
 * company-stock list; reference entries are sourcing listings, not stock claims.
 */
export type ProductSourceType =
  | 'verified_company_stock'
  | 'externally_researched'
  | 'reference_catalogue';

export interface Product {
  id: string;
  slug: string;
  name: string;
  /** Empty when no SKU has been verified. */
  sku: string;
  categorySlug: string;
  categoryName?: string;
  /** Only populated when the manufacturer/brand has been verified. */
  brand?: string;
  /** Only populated when a manufacturer model number has been verified. */
  modelNumber?: string;
  description?: string;
  images: ProductImage[];
  specifications: { label: string; value: string }[];
  pricingStatus: PricingStatus;
  /** Price in Naira. Ignored when pricingStatus === 'quotation'. */
  priceNgn?: number;
  /** ISO date (YYYY-MM-DD) when the price was last verified. */
  priceVerifiedAt?: string;
  /** Days after which a verification is considered stale. */
  verificationExpiryDays?: number;
  /** Omitted unless availability has been confirmed. */
  stockStatus?: StockStatus;
  /** True only when availability/status has been explicitly verified. */
  availabilityVerified?: boolean;
  applications?: string[];
  accessories?: string[];
  sourceType?: ProductSourceType;
  /** Kept as a string to accommodate downstream verified inventory sources. */
  verificationStatus?: string;
  /** Verified supplier name when externally researched. */
  supplier?: string;
  /** Verified supplier city/state location (e.g. Port Harcourt, Nigeria). */
  location?: string;
  /** Source listing URL when externally researched. */
  sourceUrl?: string;
  /** True when an interactive 3D model is available for this equipment. */
  viewer?: boolean;
  archived?: boolean;
}

export interface CatalogueProduct extends Product {
  categoryName: string;
  applications: string[];
  accessories: string[];
  sourceType: Extract<ProductSourceType, 'reference_catalogue'>;
}

export interface Category {
  slug: string;
  name: string;
  summary: string;
}

export interface MarketplaceCategory extends Category {
  image: string;
  tagline: string;
  focusTags: string[];
  legacySlugs?: string[];
  legacyCategoryNames?: string[];
}

export interface EnquiryCartItem {
  productId: string;
  slug: string;
  name: string;
  categorySlug: string;
  categoryName: string;
  imageUrl: string;
  imageAlt: string;
  imageType: ImageType;
  quantity: number;
  pricingStatus: PricingStatus;
  priceNgn?: number;
  priceVerifiedAt?: string;
  verificationExpiryDays?: number;
  brand?: string;
  modelNumber?: string;
  sku?: string;
  sourceType?: ProductSourceType;
}

export interface EnquiryItemPayload {
  productId: string;
  slug: string;
  name: string;
  categoryName?: string;
  quantity: number;
  sku?: string;
  brand?: string;
  modelNumber?: string;
  pricingStatus: PricingStatus;
  priceNgn?: number;
}

export interface Service {
  slug: string;
  name: string;
  summary: string;
}

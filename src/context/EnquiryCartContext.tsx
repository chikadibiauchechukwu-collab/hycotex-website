import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { EnquiryCartItem, Product } from '@/types';
import { resolvePricing } from '@/lib/pricing';

const CART_STORAGE_KEY = 'hycotex_enquiry_cart_v1';

export interface VerifiedCartEstimate {
  verifiedTotalNgn: number;
  pricedItemCount: number;
  quotedItemCount: number;
  hasPricedItems: boolean;
  hasQuotedItems: boolean;
}

interface EnquiryCartContextValue {
  items: EnquiryCartItem[];
  isOpen: boolean;
  totalUnits: number;
  verifiedEstimate: VerifiedCartEstimate;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (product: Product, quantity?: number, openDrawer?: boolean) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  getItemQuantity: (productId: string) => number;
}

const EnquiryCartContext = createContext<EnquiryCartContextValue | null>(null);

function readCartFromStorage(): EnquiryCartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is EnquiryCartItem =>
        Boolean(item && typeof item.productId === 'string' && typeof item.name === 'string' && typeof item.quantity === 'number' && item.quantity > 0),
    );
  } catch {
    return [];
  }
}

function writeCartToStorage(items: EnquiryCartItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function toCartItem(product: Product, quantity: number): EnquiryCartItem {
  const image = product.images[0];
  return {
    productId: product.id,
    slug: product.slug,
    name: product.name,
    categorySlug: product.categorySlug,
    categoryName: product.categoryName ?? product.categorySlug,
    imageUrl: image?.url ?? '/images/profiles/centrifugal-pumps.webp',
    imageAlt: image?.alt ?? product.name,
    imageType: image?.type ?? 'illustrative',
    quantity: Math.max(1, Math.floor(quantity)),
    pricingStatus: product.pricingStatus,
    priceNgn: product.priceNgn,
    priceVerifiedAt: product.priceVerifiedAt,
    verificationExpiryDays: product.verificationExpiryDays,
    brand: product.brand,
    modelNumber: product.modelNumber,
    sku: product.sku,
    sourceType: product.sourceType,
  };
}

export function EnquiryCartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<EnquiryCartItem[]>(() => readCartFromStorage());
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    writeCartToStorage(items);
  }, [items]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onStorage = (e: StorageEvent) => {
      if (e.key === CART_STORAGE_KEY) {
        setItems(readCartFromStorage());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const toggleCart = useCallback(() => setIsOpen((v) => !v), []);

  const addItem = useCallback((product: Product, quantity = 1, openDrawer = false) => {
    const qty = Math.max(1, Math.floor(quantity));
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === product.id || i.slug === product.slug);
      if (existing) {
        return prev.map((i) =>
          i.productId === existing.productId
            ? { ...toCartItem(product, i.quantity + qty), productId: existing.productId }
            : i,
        );
      }
      return [...prev, toCartItem(product, qty)];
    });
    if (openDrawer) setIsOpen(true);
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    const clamped = Math.floor(quantity);
    if (clamped <= 0) {
      setItems((prev) => prev.filter((i) => i.productId !== productId));
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.productId === productId ? { ...i, quantity: clamped } : i)),
    );
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const getItemQuantity = useCallback(
    (productId: string) => items.find((i) => i.productId === productId)?.quantity ?? 0,
    [items],
  );

  const totalUnits = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  const verifiedEstimate = useMemo<VerifiedCartEstimate>(() => {
    let verifiedTotalNgn = 0;
    let pricedItemCount = 0;
    let quotedItemCount = 0;

    for (const item of items) {
      const pricing = resolvePricing({
        id: item.productId,
        slug: item.slug,
        name: item.name,
        sku: item.sku ?? '',
        categorySlug: item.categorySlug,
        images: [],
        specifications: [],
        pricingStatus: item.pricingStatus,
        priceNgn: item.priceNgn,
        priceVerifiedAt: item.priceVerifiedAt,
        verificationExpiryDays: item.verificationExpiryDays,
      });

      if (pricing.kind === 'confirmed') {
        verifiedTotalNgn += pricing.priceNgn * item.quantity;
        pricedItemCount += 1;
      } else {
        quotedItemCount += 1;
      }
    }

    return {
      verifiedTotalNgn,
      pricedItemCount,
      quotedItemCount,
      hasPricedItems: pricedItemCount > 0,
      hasQuotedItems: quotedItemCount > 0,
    };
  }, [items]);

  const value = useMemo<EnquiryCartContextValue>(
    () => ({
      items,
      isOpen,
      totalUnits,
      verifiedEstimate,
      openCart,
      closeCart,
      toggleCart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      getItemQuantity,
    }),
    [
      items,
      isOpen,
      totalUnits,
      verifiedEstimate,
      openCart,
      closeCart,
      toggleCart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      getItemQuantity,
    ],
  );

  return <EnquiryCartContext.Provider value={value}>{children}</EnquiryCartContext.Provider>;
}

export function useEnquiryCart(): EnquiryCartContextValue {
  const ctx = useContext(EnquiryCartContext);
  if (!ctx) {
    throw new Error('useEnquiryCart must be used within EnquiryCartProvider');
  }
  return ctx;
}

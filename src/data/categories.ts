import type { Category } from '@/types';
import { MARKETPLACE_CATEGORIES } from './marketplace';
import { CATALOGUE_CATEGORIES } from './equipment';

/**
 * Catalogue categories — driven primarily by the 8 Phase 4 marketplace categories
 * while preserving legacy slugs so existing links continue to resolve.
 */
const phase4Categories: Category[] = MARKETPLACE_CATEGORIES.map((c) => ({
  slug: c.slug,
  name: c.name,
  summary: c.summary,
}));

const industrialCategories: Category[] = CATALOGUE_CATEGORIES.map((category) => ({
  slug: category.slug,
  name: category.name,
  summary: category.summary,
}));

const merged = [...phase4Categories, ...industrialCategories];

export const categories: Category[] = merged.filter(
  (category, index, array) => array.findIndex((c) => c.slug === category.slug) === index,
);

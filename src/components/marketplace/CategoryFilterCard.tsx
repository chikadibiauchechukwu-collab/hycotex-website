import { motion } from 'framer-motion';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import type { MarketplaceCategory } from '@/types';
import type { CategoryStats } from '@/services/marketplaceRepository';

interface Props {
  category: MarketplaceCategory;
  index: number;
  stats?: CategoryStats;
  active: boolean;
  onSelect: (slug: string) => void;
}

/**
 * Animated category card for the 8 core Phase 4 machinery categories.
 * Shows verified product counts when real verified/researched stock exists,
 * and otherwise states sourcing-profile count honestly without fabricating stock.
 */
export function CategoryFilterCard({ category, index, stats, active, onSelect }: Props) {
  const verifiedCount = stats?.verifiedCount ?? 0;
  const totalCount = stats?.totalCount ?? 0;

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(category.slug)}
      aria-pressed={active}
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
      className={`group relative flex h-full w-full flex-col overflow-hidden rounded-sm border text-left transition-colors duration-300 ${
        active
          ? 'border-teal-400 bg-graphite-900 shadow-glow ring-1 ring-teal-400/50'
          : 'border-white/10 bg-graphite-900/70 hover:border-teal-400/60 hover:bg-graphite-900'
      }`}
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/10 bg-graphite-950">
        <img
          src={category.image}
          alt={`${category.name} — illustrative industrial machinery`}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div
          className="absolute inset-0 bg-[linear-gradient(to_top,rgba(8,11,16,0.9)_0%,rgba(8,11,16,0.28)_55%,rgba(8,11,16,0.08)_100%)]"
          aria-hidden="true"
        />

        <div className="absolute left-3 top-3 flex items-center gap-2">
          <span className="rounded-sm border border-white/10 bg-graphite-950/80 px-2 py-1 font-mono text-[0.54rem] uppercase tracking-[0.18em] text-charcoal-200 backdrop-blur-sm">
            {String(index).padStart(2, '0')}
          </span>
          {verifiedCount > 0 ? (
            <span className="inline-flex items-center gap-1 rounded-sm border border-teal-400/40 bg-teal-500/20 px-2 py-1 font-mono text-[0.54rem] uppercase tracking-[0.14em] text-teal-200 backdrop-blur-sm">
              <CheckCircle2 className="h-2.5 w-2.5" aria-hidden="true" />
              {verifiedCount} verified
            </span>
          ) : (
            <span className="rounded-sm border border-white/10 bg-graphite-950/75 px-2 py-1 font-mono text-[0.52rem] uppercase tracking-[0.14em] text-charcoal-300 backdrop-blur-sm">
              {totalCount} profile{totalCount === 1 ? '' : 's'}
            </span>
          )}
        </div>

        <span
          className={`absolute right-3 top-3 h-2 w-2 rounded-full transition-colors ${
            active ? 'bg-teal-400 shadow-[0_0_10px_#2F86FF]' : 'bg-ember-500/80'
          }`}
          aria-hidden="true"
        />

        <span className="absolute bottom-2.5 left-3 font-mono text-[0.54rem] uppercase tracking-[0.18em] text-teal-300">
          {category.tagline}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-base font-bold tracking-tight !text-white sm:text-lg">
            {category.name}
          </h3>
          <ArrowUpRight
            className={`mt-0.5 h-4 w-4 shrink-0 transition-transform ${
              active
                ? 'text-teal-300 translate-x-0.5 -translate-y-0.5'
                : 'text-charcoal-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-teal-300'
            }`}
            aria-hidden="true"
          />
        </div>
        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-charcoal-300">
          {category.summary}
        </p>
        <div className="mt-4 flex flex-wrap gap-1.5 pt-2">
          {category.focusTags.map((tag) => (
            <span
              key={tag}
              className="rounded-sm border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[0.52rem] uppercase tracking-[0.12em] text-charcoal-300"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      <span
        aria-hidden="true"
        className={`absolute inset-x-0 bottom-0 h-0.5 origin-left bg-teal-400 transition-transform duration-300 ${
          active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
        }`}
      />
    </motion.button>
  );
}

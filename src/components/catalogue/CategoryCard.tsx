import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { EquipmentGlyph } from './EquipmentGlyph';
import type { EquipmentProfile } from '@/data/equipment';

interface Props {
  profile: EquipmentProfile;
  index?: number;
  /** dark = on a graphite section, light = on a light section */
  tone?: 'light' | 'dark';
}

export function CategoryCard({ profile, index = 1, tone = 'light' }: Props) {
  const dark = tone === 'dark';
  return (
    <Link
      to={`/products/${profile.slug}`}
      className={`group relative flex h-full flex-col overflow-hidden rounded-sm border transition-all duration-300 hover:-translate-y-1 ${
        dark
          ? 'border-white/10 bg-graphite-900/70 hover:border-teal-400/60 hover:bg-graphite-800/80'
          : 'border-charcoal-200 bg-white hover:border-teal-500/50 hover:shadow-lift'
      }`}
    >
      <div
        className={`relative aspect-[16/10] overflow-hidden border-b ${
          dark ? 'border-white/10 bg-graphite-950' : 'border-charcoal-100 bg-graphite-950'
        }`}
      >
        {profile.image ? (
          <>
            <img
              src={profile.image}
              alt={profile.imageAlt ?? `${profile.name} — illustrative reference photograph`}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            />
            <div
              className="absolute inset-0 bg-[linear-gradient(to_top,rgba(5,8,12,0.88),rgba(5,8,12,0.18)_55%,rgba(5,8,12,0.05))]"
              aria-hidden="true"
            />
            <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-sm bg-graphite-950/70 px-2 py-1 font-mono text-[0.52rem] uppercase tracking-[0.18em] text-charcoal-200 backdrop-blur-sm">
              HYCOTEX / Illustrative
            </span>
          </>
        ) : (
          <>
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_45%,rgba(7,93,232,0.22),transparent_70%)]" aria-hidden="true" />
            <div className="absolute inset-0 text-silver transition-transform duration-700 group-hover:scale-[1.04]">
              <EquipmentGlyph art={profile.art} title={`${profile.name} — technical illustration`} />
            </div>
          </>
        )}
        <span className="absolute left-3 top-3 rounded-sm bg-graphite-950/70 px-2 py-1 font-mono text-[0.52rem] uppercase tracking-[0.2em] text-charcoal-200 backdrop-blur-sm">
          {String(index).padStart(2, '0')} / Sourcing profile
        </span>
        <span className="absolute right-3 top-3 h-1.5 w-1.5 rounded-full bg-ember-500 opacity-80" aria-hidden="true" />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className={`font-mono text-[0.55rem] uppercase tracking-[0.2em] ${dark ? 'text-teal-300' : 'text-teal-700'}`}>
          {profile.categoryName}
        </p>
        <h3 className={`mt-2 font-display text-lg font-bold tracking-tight ${dark ? '!text-white' : '!text-graphite-950'}`}>
          {profile.name}
        </h3>
        <p className={`mt-2 text-[0.82rem] leading-relaxed ${dark ? 'text-charcoal-300' : 'text-charcoal-600'}`}>
          {profile.headline}
        </p>
        <div className={`mt-4 flex items-center justify-between border-t pt-3 ${dark ? 'border-white/10' : 'border-charcoal-100'}`}>
          <span className={`font-mono text-[0.55rem] uppercase tracking-[0.16em] ${dark ? 'text-charcoal-400' : 'text-charcoal-600'}`}>
            Configured to specification
          </span>
          <span
            className={`inline-flex h-7 w-7 items-center justify-center rounded-sm border transition-colors ${
              dark
                ? 'border-white/15 text-white group-hover:border-teal-400 group-hover:bg-teal-500'
                : 'border-charcoal-200 text-graphite-900 group-hover:border-teal-500 group-hover:bg-teal-500 group-hover:text-white'
            }`}
            aria-hidden="true"
          >
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}

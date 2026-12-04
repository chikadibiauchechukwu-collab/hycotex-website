import { X } from 'lucide-react';
import { PART_BY_ID } from './pumpData';
import type { PartId } from './pumpData';

/** Small panel explaining the selected component. General engineering description only. */
export function PumpComponentInfo({ id, onClose, className = '' }: { id: PartId; onClose: () => void; className?: string }) {
  const def = PART_BY_ID[id];
  return (
    <aside
      className={`rounded-sm border border-white/12 bg-graphite-950/92 p-4 text-white shadow-deep backdrop-blur-xl ${className}`}
      aria-live="polite"
      aria-label={`Selected component: ${def.name}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 font-mono text-[0.58rem] uppercase tracking-[0.2em] text-teal-300">
            <span className="h-1 w-1 rounded-full bg-ember-500" aria-hidden="true" />
            Component selected
          </p>
          <h3 className="mt-1.5 font-display text-base font-bold !text-white">{def.name}</h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="-mr-1 -mt-1 rounded-sm p-1.5 text-charcoal-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-400"
          aria-label="Close component information"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <p className="mt-1 font-mono text-[0.55rem] uppercase tracking-[0.18em] text-charcoal-500">Function</p>
      <p className="mt-1 text-[0.8rem] leading-relaxed text-charcoal-200">{def.description}</p>

      <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5">
        <span className="font-mono text-[0.55rem] uppercase tracking-[0.16em] text-charcoal-500">Illustrative assembly</span>
        <span className="font-mono text-[0.55rem] uppercase tracking-[0.16em] text-charcoal-500">
          {def.enclosedBy?.length ? 'Enclosed part' : 'External part'}
        </span>
      </div>
      <p className="mt-2 text-[0.65rem] leading-snug text-charcoal-500">
        General description of this class of component. Not a HYCOTEX specification or spare-part number.
      </p>
    </aside>
  );
}

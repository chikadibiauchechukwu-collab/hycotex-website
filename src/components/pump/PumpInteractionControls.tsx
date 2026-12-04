import { Layers, ListTree, Package, RotateCcw, Scan, ZoomIn, ZoomOut } from 'lucide-react';
import { PARTS } from './pumpData';
import type { PartId } from './pumpData';

interface Props {
  webgl: boolean;
  explore: boolean;
  explodeValue: number; // 0-100
  selected: PartId | null;
  onToggleExplore: () => void;
  onAssemble: () => void;
  onExplodeFull: () => void;
  onReset: () => void;
  onZoom: (factor: number) => void;
  onExplode: (value: number) => void;
  onSelect: (id: PartId) => void;
}

const iconBtn =
  'inline-flex h-10 w-10 items-center justify-center rounded-sm border border-white/12 bg-white/[0.03] text-charcoal-100 transition-colors hover:border-teal-400 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-400';

/** Control deck under the viewport: assemble, explode, reset, zoom and the component index. */
export function PumpInteractionControls({
  webgl,
  explore,
  explodeValue,
  selected,
  onToggleExplore,
  onAssemble,
  onExplodeFull,
  onReset,
  onZoom,
  onExplode,
  onSelect,
}: Props) {
  const assembled = explodeValue < 2;
  const exploded = explodeValue > 98;

  return (
    <div className="mt-3">
      <div className="flex flex-col gap-2 rounded-sm border border-white/10 bg-graphite-900/50 p-2 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="grid grid-cols-2 gap-1.5 sm:contents">
          <button
            type="button"
            onClick={onAssemble}
            aria-pressed={assembled}
            className={`inline-flex h-10 items-center justify-center gap-2 rounded-sm px-3.5 font-mono text-[0.62rem] font-semibold uppercase tracking-[0.14em] transition-colors sm:justify-start ${
              assembled ? 'bg-teal-500 text-white' : 'border border-white/12 text-charcoal-200 hover:border-teal-400 hover:text-white'
            }`}
          >
            <Package className="h-3.5 w-3.5" aria-hidden="true" /> Assembled
          </button>
          <button
            type="button"
            onClick={onExplodeFull}
            aria-pressed={exploded}
            className={`inline-flex h-10 items-center justify-center gap-2 rounded-sm px-3.5 font-mono text-[0.62rem] font-semibold uppercase tracking-[0.14em] transition-colors sm:justify-start ${
              exploded ? 'bg-teal-500 text-white' : 'border border-white/12 text-charcoal-200 hover:border-teal-400 hover:text-white'
            }`}
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" /> Exploded
          </button>
        </div>

        <div className="flex items-center gap-1.5 sm:contents">
          <span className="mx-0.5 hidden h-6 w-px bg-white/10 sm:block" aria-hidden="true" />
          <button type="button" onClick={onReset} className={iconBtn} aria-label="Reset view" title="Reset view">
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
          {webgl && (
            <>
              <button type="button" onClick={() => onZoom(0.8)} className={iconBtn} aria-label="Zoom in" title="Zoom in">
                <ZoomIn className="h-4 w-4" aria-hidden="true" />
              </button>
              <button type="button" onClick={() => onZoom(1.25)} className={iconBtn} aria-label="Zoom out" title="Zoom out">
                <ZoomOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </>
          )}
          <button
            type="button"
            onClick={onToggleExplore}
            aria-pressed={explore}
            className={`ml-auto inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-sm px-3 font-mono text-[0.62rem] font-semibold uppercase tracking-[0.14em] transition-colors sm:flex-none sm:px-4 ${
              explore ? 'bg-white text-graphite-950 hover:bg-charcoal-100' : 'border border-white/20 text-white hover:border-teal-400'
            }`}
          >
            <ListTree className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="sm:hidden">{explore ? 'Hide list' : 'Inspect'}</span>
            <span className="hidden sm:inline">{explore ? 'Hide components' : 'Inspect components'}</span>
          </button>
        </div>
      </div>

      {explore && (
        <div className="mt-2 rounded-sm border border-white/10 bg-graphite-900/70 p-4">
          {webgl && (
            <label className="flex items-center gap-3 text-xs text-charcoal-200">
              <span className="w-24 shrink-0 font-mono text-[0.6rem] uppercase tracking-[0.14em] text-charcoal-300">
                Exploded view
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={explodeValue}
                onChange={(e) => onExplode(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer accent-[#2F86FF]"
                aria-valuetext={`${explodeValue} percent exploded`}
              />
              <span className="w-9 text-right font-mono text-[0.65rem] tabular-nums">{explodeValue}%</span>
            </label>
          )}
          <p className="mb-2.5 mt-4 flex items-center gap-2 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-charcoal-300">
            <Scan className="h-3.5 w-3.5 text-teal-400" aria-hidden="true" />
            Component index — {webgl ? 'tap to locate and read' : 'tap to read'}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {PARTS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelect(p.id)}
                aria-pressed={selected === p.id}
                className={`shrink-0 whitespace-nowrap rounded-sm border px-2.5 py-1.5 text-[0.7rem] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-400 ${
                  selected === p.id
                    ? 'border-teal-400 bg-teal-500 font-semibold text-white'
                    : 'border-white/12 text-charcoal-200 hover:border-teal-400 hover:text-white'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

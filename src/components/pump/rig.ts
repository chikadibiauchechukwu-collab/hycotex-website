import type { PartId } from './pumpData';

/**
 * Mutable state shared between the DOM UI, GSAP and the render loop.
 * It lives in a ref so animating it never triggers React re-renders.
 */
export interface PumpRig {
  /** 0 = assembled … 1 = fully exploded */
  explode: number;
  /** shaft rotation (radians), advanced by the render loop */
  spin: number;
  selected: PartId | null;
  hover: PartId | null;
  highlight: Set<PartId>;
  ghost: Set<PartId>;
  /** current ghost amount per part, written by each part (used to ignore clicks on ghosted parts) */
  ghostValue: Partial<Record<PartId, number>>;
  /** story scroll progress (target) 0…1 */
  progress: number;
  /** reduced motion: apply highlight/ghost instantly (the render loop may be on-demand) */
  instant: boolean;
}

export function createRig(initialExplode = 0): PumpRig {
  return {
    explode: initialExplode,
    spin: 0,
    selected: null,
    hover: null,
    highlight: new Set(),
    ghost: new Set(),
    ghostValue: {},
    progress: 0,
    instant: false,
  };
}

export interface PumpApi {
  resetView: () => void;
  /** pull back far enough that a fully exploded assembly stays inside the canvas */
  explodeView: () => void;
  zoom: (factor: number) => void;
  focus: (id: PartId) => void;
  /** request one frame (needed when the render loop is on-demand) */
  invalidate: () => void;
}

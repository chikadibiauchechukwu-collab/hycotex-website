import { lazy, Suspense, useRef } from 'react';
import { useNearViewport } from './hooks';

const Experience = lazy(() =>
  import('./CentrifugalPumpExperience').then((m) => ({ default: m.CentrifugalPumpExperience })),
);

function Placeholder({ label }: { label: string }) {
  return (
    <div className="w-full" aria-hidden="true">
      <div className="flex aspect-[4/3] w-full items-center justify-center rounded-sm border border-white/10 bg-[radial-gradient(ellipse_at_50%_58%,#16233a_0%,#0b111a_58%,#07090d_100%)] sm:aspect-[16/10]">
        <span className="max-w-[18rem] px-6 text-center font-mono text-[0.62rem] uppercase tracking-[0.18em] text-charcoal-500">
          {label}
        </span>
      </div>
      <div className="mt-3 h-[3.75rem] rounded-sm border border-white/10 bg-graphite-900/50" />
    </div>
  );
}

/**
 * Defers the whole interactive inspector (wrapper, GSAP and the 3D scene) until
 * the visitor approaches it. The reserved area matches the viewer so the page
 * does not jump when it mounts.
 */
export function DeferredPumpExplorer() {
  const ref = useRef<HTMLDivElement>(null);
  const near = useNearViewport(ref, '700px');

  return (
    <div ref={ref} className="w-full">
      {near ? (
        <Suspense fallback={<Placeholder label="Preparing interactive 3D viewer…" />}>
          <Experience />
        </Suspense>
      ) : (
        <Placeholder label="Interactive 3D viewer — loads as you approach" />
      )}
    </div>
  );
}

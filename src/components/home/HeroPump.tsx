import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { detectQuality, hasWebGL } from '@/components/three/capability';
import type { Quality } from '@/components/three/capability';
import { PumpLoadingFallback } from '@/components/pump/PumpLoadingFallback';
import { useNearViewport, usePageVisible, useReducedMotionPref } from '@/components/pump/hooks';
import { createRig } from '@/components/pump/rig';

const PumpScene = lazy(() => import('@/components/pump/PumpScene'));

class Boundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * Cinematic homepage stage. This is the genuine procedural Three.js pump, not
 * a video pretending to be 3D: it renders live, orbits slowly, and gives way to
 * the full interactive inspector further down the page.
 */
export function HeroPump() {
  const reduced = useReducedMotionPref();
  const prefersReduced = useReducedMotion();
  const boxRef = useRef<HTMLDivElement>(null);
  const rig = useRef(createRig());
  const near = useNearViewport(boxRef, '240px', true);
  const visible = usePageVisible();

  const [quality, setQuality] = useState<Quality | null>(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [slow, setSlow] = useState(false);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 20, mass: 0.8 });
  const sy = useSpring(my, { stiffness: 60, damping: 20, mass: 0.8 });

  useEffect(() => {
    rig.current.instant = reduced;
  }, [reduced]);

  useEffect(() => {
    if (!hasWebGL()) {
      setFailed(true);
      return;
    }
    const q = detectQuality();
    // Keep the hero affordable on phones; the inspector can use the full tier.
    setQuality(q === 'high' ? 'high' : q);
  }, []);

  useEffect(() => {
    if (ready || failed || !quality) return;
    // A slow network or software renderer should not leave a permanent
    // "loading" badge over the hero. The drawing stays as the honest preview.
    const timer = window.setTimeout(() => setSlow(true), 8000);
    return () => window.clearTimeout(timer);
  }, [ready, failed, quality]);

  const show3D = quality !== null && !failed;
  const active = near && visible;

  return (
    <div
      ref={boxRef}
      onPointerMove={(e) => {
        if (prefersReduced) return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set(((e.clientX - r.left) / r.width - 0.5) * 18);
        my.set(((e.clientY - r.top) / r.height - 0.5) * 12);
      }}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
      className="relative mx-auto aspect-[4/3] w-full max-w-[42rem] lg:max-w-none lg:aspect-[5/4]"
    >
      {/* stage glow */}
      <div
        className="pointer-events-none absolute inset-[-8%] rounded-full bg-[radial-gradient(ellipse_at_55%_55%,rgba(7,93,232,0.24),transparent_62%)] blur-2xl"
        aria-hidden="true"
      />
      {/* precision frame */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <span className="absolute left-0 top-0 h-5 w-5 border-l border-t border-teal-400/50" />
        <span className="absolute right-0 top-0 h-5 w-5 border-r border-t border-teal-400/50" />
        <span className="absolute bottom-0 left-0 h-5 w-5 border-b border-l border-teal-400/50" />
        <span className="absolute bottom-0 right-0 h-5 w-5 border-b border-r border-teal-400/50" />
        <span className="absolute left-1/2 top-0 h-px w-16 -translate-x-1/2 bg-gradient-to-r from-transparent via-teal-400/40 to-transparent" />
        <span className="absolute bottom-0 left-1/2 h-px w-16 -translate-x-1/2 bg-gradient-to-r from-transparent via-teal-400/40 to-transparent" />
      </div>

      <motion.div
        style={prefersReduced ? undefined : { x: sx, y: sy }}
        className="absolute inset-[4%] sm:inset-[6%]"
      >
        {/* static technical drawing: reserves space, covers loading and no-WebGL */}
        <div className={`absolute inset-0 transition-opacity duration-700 ${ready && show3D ? 'opacity-0' : 'opacity-100'}`}>
          <PumpLoadingFallback loading={show3D && !ready && !slow} unavailable={failed} />
        </div>

        {show3D && active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: ready ? 1 : 0 }}
            transition={{ duration: 1.1 }}
            className="pointer-events-none absolute inset-0"
          >
            <Boundary onError={() => setFailed(true)}>
              <Suspense fallback={null}>
                <PumpScene
                  mode="hero"
                  quality={quality}
                  reduced={reduced}
                  active={active}
                  rig={rig}
                  interactive={false}
                  idleRotate
                  onReady={() => setReady(true)}
                />
              </Suspense>
            </Boundary>
          </motion.div>
        )}
      </motion.div>

      {/* HUD */}
      <div className="pointer-events-none absolute left-1 top-3 flex items-center gap-2 rounded-sm border border-white/10 bg-graphite-950/55 px-2.5 py-1.5 backdrop-blur-sm sm:left-3">
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ember-500 opacity-60" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-ember-500" />
        </span>
        <span className="font-mono text-[0.55rem] uppercase tracking-[0.2em] text-charcoal-100">
          {show3D && ready ? 'Live 3D · Illustrative' : 'Technical preview'}
        </span>
      </div>

      <div className="pointer-events-none absolute bottom-2 left-1 hidden flex-col gap-1 sm:flex">
        <span className="font-mono text-[0.55rem] uppercase tracking-[0.2em] text-charcoal-400">Signature centrifugal pump</span>
        <span className="font-mono text-[0.55rem] uppercase tracking-[0.2em] text-charcoal-500">Pump · coupling guard · motor · base frame</span>
      </div>

      <a
        href="#engineering-explorer"
        className="absolute bottom-2 right-1 inline-flex items-center gap-2 rounded-sm border border-white/15 bg-graphite-950/60 px-3 py-2 font-mono text-[0.55rem] uppercase tracking-[0.16em] text-charcoal-100 backdrop-blur transition-colors hover:border-teal-400 hover:text-white sm:bottom-3 sm:right-3"
      >
        Inspect in 3D
        <span className="h-1 w-1 rounded-full bg-teal-400" aria-hidden="true" />
      </a>
    </div>
  );
}

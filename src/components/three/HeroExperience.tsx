import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { SceneFallback } from './SceneFallback';
import { detectQuality, hasWebGL } from './capability';
import type { Quality } from './capability';

// The whole 3D stack (three, R3F, drei, gsap) lives in this lazy chunk and is
// only downloaded when the hero can actually use it.
const loadScene = () => import('./HeroScene');
const HeroScene = lazy(loadScene);

type State = 'loading' | 'ready' | 'fallback';

/** If the 3D layer throws (shader error, lost context…) the static drawing stays visible. */
class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err: unknown) {
    if (import.meta.env.DEV) console.error('[HeroExperience] 3D scene failed:', err);
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function useReducedMotionPref() {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false,
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setReduced(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduced;
}

/**
 * Homepage hero 3D viewport.
 * Layers:  [static drawing — always present, reserves the space]  →  [WebGL canvas, fades in after its first frame]
 * `data-hero-state` on the root (loading | ready | fallback) shows what is happening in DevTools.
 */
export function HeroExperience() {
  const reduced = useReducedMotionPref();
  const boxRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<State>('loading');
  const [quality, setQuality] = useState<Quality | null>(null);
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);

  // capability check (client only)
  useEffect(() => {
    if (!hasWebGL()) {
      setState('fallback');
      if (import.meta.env.DEV) console.warn('[HeroExperience] WebGL unavailable — showing static fallback');
      return;
    }
    setQuality(detectQuality());
  }, []);

  // pause rendering when off-screen or the tab is hidden
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: '80px' });
    io.observe(el);
    const vis = () => setPageVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', vis);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', vis);
    };
  }, []);

  // safety net: if no frame has been drawn after 12 s, keep the static drawing and say so in dev
  useEffect(() => {
    if (state !== 'loading' || quality === null) return;
    const id = window.setTimeout(() => {
      if (import.meta.env.DEV) console.warn('[HeroExperience] no first frame after 12 s — fallback stays visible');
    }, 12000);
    return () => window.clearTimeout(id);
  }, [state, quality]);

  const onReady = useCallback(() => {
    setState('ready');
    if (import.meta.env.DEV) console.info('[HeroExperience] 3D scene drew its first frame');
  }, []);
  const onError = useCallback(() => setState('fallback'), []);

  return (
    <div
      ref={boxRef}
      data-hero-state={state}
      className="relative mx-auto aspect-square w-full max-w-[30rem] sm:max-w-[36rem] lg:max-w-none"
      role="img"
      aria-label="Interactive 3D model of an industrial gear assembly with a crank-driven piston"
    >
      {/* base layer */}
      <div className="absolute inset-[4%]">
        <SceneFallback />
      </div>

      {/* 3D layer */}
      {quality !== null && state !== 'fallback' && (
        <motion.div
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: state === 'ready' ? 1 : 0 }}
          transition={{ duration: 0.9 }}
        >
          <SceneBoundary onError={onError}>
            <Suspense fallback={null}>
              <HeroScene quality={quality} reduced={reduced} active={inView && pageVisible} onReady={onReady} />
            </Suspense>
          </SceneBoundary>
        </motion.div>
      )}
    </div>
  );
}

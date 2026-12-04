import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { Hand, MousePointer2 } from 'lucide-react';
import { detectQuality, hasWebGL } from '@/components/three/capability';
import type { Quality } from '@/components/three/capability';
import { PumpComponentInfo } from './PumpComponentInfo';
import { PumpInteractionControls } from './PumpInteractionControls';
import { PumpLoadingFallback } from './PumpLoadingFallback';
import { useNearViewport, usePageVisible, useReducedMotionPref } from './hooks';
import { createRig } from './rig';
import type { PumpApi } from './rig';
import type { PartId } from './pumpData';

// the whole 3D stack (three, R3F, drei, gsap) is in this lazy chunk
const PumpScene = lazy(() => import('./PumpScene'));

type State = 'loading' | 'ready' | 'fallback';

class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err: unknown) {
    if (import.meta.env.DEV) console.error('[CentrifugalPumpExperience] 3D scene failed:', err);
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * The genuine interactive 3D engineering viewport.
 *  - drag to rotate; wheel/pinch zoom after "Inspect components"
 *  - click or tap a part (or pick it from the index) to highlight it and read what it does
 *  - assembled / exploded, exploded slider, reset view
 * `data-pump-state` (loading | ready | fallback) reports state in DevTools.
 */
export function CentrifugalPumpExperience() {
  const reduced = useReducedMotionPref();
  const boxRef = useRef<HTMLDivElement>(null);
  const rig = useRef(createRig());
  const apiRef = useRef<PumpApi | null>(null);
  const near = useNearViewport(boxRef);
  const pageVisible = usePageVisible();

  const [state, setState] = useState<State>('loading');
  const [quality, setQuality] = useState<Quality | null>(null);
  const [selected, setSelected] = useState<PartId | null>(null);
  const [explore, setExplore] = useState(false);
  const [explodeUI, setExplodeUI] = useState(0);
  const [idleRotate, setIdleRotate] = useState(true);
  const [hint, setHint] = useState(true);

  useEffect(() => {
    rig.current.instant = reduced;
  }, [reduced]);

  useEffect(() => {
    if (!hasWebGL()) {
      setState('fallback');
      if (import.meta.env.DEV) console.warn('[CentrifugalPumpExperience] WebGL unavailable — static fallback shown');
      return;
    }
    setQuality(detectQuality());
  }, []);

  useEffect(() => () => void gsap.killTweensOf(rig.current), []);

  const poke = () => apiRef.current?.invalidate();

  const animateExplode = useCallback(
    (to: number) => {
      gsap.killTweensOf(rig.current);
      if (reduced) {
        rig.current.explode = to;
        setExplodeUI(Math.round(to * 100));
        poke();
        return;
      }
      gsap.to(rig.current, {
        explode: to,
        duration: 1.7,
        ease: 'power3.inOut',
        onUpdate: () => setExplodeUI(Math.round(rig.current.explode * 100)),
      });
    },
    [reduced],
  );

  const select = useCallback((id: PartId | null) => {
    rig.current.selected = id;
    setSelected(id);
    if (id) {
      setIdleRotate(false);
      setHint(false);
    }
    poke();
  }, []);

  const toggleExplore = () => {
    if (explore) {
      setExplore(false);
      select(null);
      animateExplode(0);
      apiRef.current?.resetView();
      setIdleRotate(true);
    } else {
      setExplore(true);
      setIdleRotate(false);
      setHint(false);
      animateExplode(1);
      apiRef.current?.explodeView();
    }
  };

  const pickFromList = (id: PartId) => {
    select(id);
    apiRef.current?.focus(id);
  };

  const onSlider = (v: number) => {
    gsap.killTweensOf(rig.current);
    rig.current.explode = v / 100;
    setExplodeUI(v);
    poke();
  };

  const webgl = state !== 'fallback';
  const active = near && pageVisible;

  return (
    <div className="w-full">
      <div
        ref={boxRef}
        data-pump-state={state}
        className="relative aspect-[4/3] w-full overflow-hidden rounded-sm border border-white/10 bg-[radial-gradient(ellipse_at_50%_58%,#16233a_0%,#0b111a_58%,#07090d_100%)] sm:aspect-[16/10]"
      >
        {/* precision HUD */}
        <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-sm border border-white/10 bg-graphite-950/70 px-2.5 py-1.5 font-mono text-[0.55rem] uppercase tracking-[0.18em] text-charcoal-100 backdrop-blur">
            <MousePointer2 className="h-3 w-3 text-teal-400" aria-hidden="true" />
            Interactive 3D
          </span>
          <span className="hidden rounded-sm border border-white/10 bg-graphite-950/70 px-2.5 py-1.5 font-mono text-[0.55rem] uppercase tracking-[0.18em] text-charcoal-400 backdrop-blur sm:inline">
            15 selectable components
          </span>
        </div>

        <div className="absolute inset-[4%]">
          <PumpLoadingFallback loading={state === 'loading' && quality !== null} unavailable={state === 'fallback'} />
        </div>

        {quality !== null && state !== 'fallback' && (
          <motion.div
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: state === 'ready' ? 1 : 0 }}
            transition={{ duration: 0.9 }}
          >
            <SceneBoundary onError={() => setState('fallback')}>
              <Suspense fallback={null}>
                <PumpScene
                  mode="hero"
                  quality={quality}
                  reduced={reduced}
                  active={active}
                  rig={rig}
                  apiRef={apiRef}
                  interactive={explore}
                  idleRotate={idleRotate && !selected}
                  onReady={() => setState('ready')}
                  onSelect={select}
                  onInteract={() => {
                    setIdleRotate(false);
                    setHint(false);
                  }}
                />
              </Suspense>
            </SceneBoundary>
          </motion.div>
        )}

        {webgl && state === 'ready' && hint && (
          <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex items-center gap-2 rounded-sm border border-white/12 bg-graphite-950/70 px-2.5 py-1.5 font-mono text-[0.55rem] uppercase tracking-[0.18em] text-charcoal-100 backdrop-blur">
            <Hand className="h-3.5 w-3.5 text-teal-400" aria-hidden="true" />
            Click a component · drag to orbit
          </div>
        )}

        {selected && (
          <PumpComponentInfo id={selected} onClose={() => select(null)} className="absolute right-3 top-14 z-10 hidden w-72 sm:block" />
        )}
      </div>

      {selected && <PumpComponentInfo id={selected} onClose={() => select(null)} className="mt-3 sm:hidden" />}

      <PumpInteractionControls
        webgl={webgl}
        explore={explore}
        explodeValue={explodeUI}
        selected={selected}
        onToggleExplore={toggleExplore}
        onAssemble={() => {
          animateExplode(0);
          setExplore(false);
          setIdleRotate(true);
          apiRef.current?.resetView();
        }}
        onExplodeFull={() => {
          animateExplode(1);
          setExplore(true);
          setIdleRotate(false);
          setHint(false);
          apiRef.current?.explodeView();
        }}
        onReset={() => apiRef.current?.resetView()}
        onZoom={(f) => apiRef.current?.zoom(f)}
        onExplode={onSlider}
        onSelect={pickFromList}
      />
    </div>
  );
}

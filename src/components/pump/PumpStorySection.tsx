import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, MoveDown } from 'lucide-react';
import { detectQuality, hasWebGL } from '@/components/three/capability';
import type { Quality } from '@/components/three/capability';
import { PumpLoadingFallback } from './PumpLoadingFallback';
import { useNearViewport, usePageVisible, useReducedMotionPref } from './hooks';
import { createRig } from './rig';
import { STORY_STEPS } from './pumpData';

const PumpScene = lazy(() => import('./PumpScene'));

class Boundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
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
 * "Engineering, revealed." — a pinned, scroll-scrubbed 3D disassembly.
 *
 * A tall section holds a CSS-sticky viewport; ScrollTrigger maps scroll position
 * to camera + exploded-view progress in the real Three.js scene. Nothing
 * autoplays, the visitor can skip at any time, and normal scrolling is never
 * intercepted. Reduced motion / no WebGL gets a readable static sequence.
 */
export function PumpStorySection() {
  const reduced = useReducedMotionPref();
  const tallRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const rig = useRef(createRig());
  const near = useNearViewport(tallRef, '700px');
  const inView = useNearViewport(stickyRef, '40px');
  const pageVisible = usePageVisible();

  const [quality, setQuality] = useState<Quality | null>(null);
  const [webgl, setWebgl] = useState(true);
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (!hasWebGL()) {
      setWebgl(false);
      return;
    }
    setQuality(detectQuality());
  }, []);

  useEffect(() => {
    if (near) setMounted(true);
  }, [near]);

  const scrubbed = webgl && !reduced;

  useEffect(() => {
    if (!scrubbed || !mounted) return;
    let kill: (() => void) | undefined;
    let cancelled = false;
    (async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
      if (cancelled || !tallRef.current) return;
      gsap.registerPlugin(ScrollTrigger);
      const st = ScrollTrigger.create({
        trigger: tallRef.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          rig.current.progress = self.progress;
          if (barRef.current) barRef.current.style.transform = `scaleX(${self.progress})`;
        },
      });
      kill = () => st.kill();
    })();
    return () => {
      cancelled = true;
      kill?.();
    };
  }, [scrubbed, mounted]);

  const skip = () => document.getElementById('after-pump-story')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  const s = STORY_STEPS[step];
  const last = step === STORY_STEPS.length - 1;

  // ---- static version (reduced motion or no WebGL) ----
  if (!scrubbed) {
    return (
      <section id="pump-story" aria-labelledby="pump-story-title" className="on-dark relative bg-graphite-950 pb-24 pt-20 text-white sm:pt-24">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.24em] text-teal-300">Exploded view · static sequence</p>
          <h2 id="pump-story-title" className="mt-4 text-4xl font-extrabold leading-[1.02] tracking-[-0.04em] !text-white sm:text-6xl">
            Engineering,
            <br />
            revealed.
          </h2>
          <p className="mt-4 max-w-xl text-charcoal-300">
            Every component has a purpose. Every detail is engineered for performance. The animated sequence is not
            running on this device; the same assembly is described below.
          </p>
          <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="aspect-[4/3] rounded-sm border border-white/10 bg-graphite-900 p-4">
              <PumpLoadingFallback />
            </div>
            <ol className="space-y-5">
              {STORY_STEPS.map((st, i) => (
                <li key={st.title} className="border-l border-teal-500/50 pl-4">
                  <p className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-charcoal-400">Step {i + 1}</p>
                  <h3 className="mt-1 font-display text-lg font-bold !text-white">{st.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-charcoal-300">{st.text}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-sm bg-teal-500 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-400"
            >
              Explore HYCOTEX engineering solutions <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <span className="font-mono text-[0.6rem] uppercase tracking-[0.16em] text-charcoal-400">
              Illustrative 3D assembly · not a HYCOTEX product
            </span>
          </div>
        </div>
        <div id="after-pump-story" />
      </section>
    );
  }

  // ---- scroll-driven version ----
  return (
    <section id="pump-story" aria-label="Exploded view of a centrifugal pump, driven by scroll" className="on-dark relative bg-graphite-950 text-white">
      <div ref={tallRef} style={{ height: '560vh' }}>
        <div
          ref={stickyRef}
          className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[radial-gradient(ellipse_at_50%_58%,#16233a_0%,#0b111a_58%,#07090d_100%)]"
        >
          <div className="pointer-events-none absolute inset-0 bg-blueprint-fine opacity-60" aria-hidden="true" />

          {/* viewport */}
          <div className="absolute inset-0">
            <div className="absolute inset-[6%] opacity-50">
              <PumpLoadingFallback loading={!ready && quality !== null} />
            </div>
            {quality !== null && mounted && (
              <div className="absolute inset-0 transition-opacity duration-700" style={{ opacity: ready ? 1 : 0 }}>
                <Boundary onError={() => setWebgl(false)}>
                  <Suspense fallback={null}>
                    <PumpScene
                      mode="story"
                      quality={quality}
                      reduced={reduced}
                      active={inView && pageVisible}
                      rig={rig}
                      labels={false}
                      onReady={() => setReady(true)}
                      onStep={setStep}
                    />
                  </Suspense>
                </Boundary>
              </div>
            )}
          </div>

          {/* top bar */}
          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-4 px-5 pt-24 sm:px-8 sm:pt-28 lg:px-10">
            <div>
              <p className="font-mono text-[0.6rem] uppercase tracking-[0.26em] text-teal-300">Cinematic exploded view</p>
              <h2 className="mt-2 font-display text-2xl font-extrabold leading-none tracking-[-0.04em] !text-white sm:text-3xl">
                Engineering, revealed.
              </h2>
            </div>
            <button
              type="button"
              onClick={skip}
              className="pointer-events-auto inline-flex items-center gap-2 rounded-sm border border-white/15 bg-graphite-950/60 px-3 py-2 font-mono text-[0.58rem] uppercase tracking-[0.16em] text-charcoal-100 backdrop-blur transition-colors hover:border-teal-400 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-400"
            >
              Skip sequence <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* side index */}
          <div className="pointer-events-none absolute right-5 top-1/2 hidden -translate-y-1/2 flex-col items-end gap-3 lg:flex" aria-hidden="true">
            {STORY_STEPS.map((st, i) => (
              <span
                key={st.title}
                className={`flex items-center gap-2 font-mono text-[0.55rem] uppercase tracking-[0.18em] transition-colors ${
                  i === step ? 'text-white' : 'text-charcoal-600'
                }`}
              >
                <span className={`h-px transition-all ${i === step ? 'w-7 bg-teal-400' : 'w-3 bg-charcoal-700'}`} />
                {String(i + 1).padStart(2, '0')}
              </span>
            ))}
          </div>

          {/* caption */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-graphite-950 via-graphite-950/80 to-transparent px-5 pb-8 pt-28 sm:px-8 lg:px-10">
            <div className="mx-auto flex max-w-7xl flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div className="max-w-lg" aria-live="polite">
                <p className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-teal-300">
                  {String(step + 1).padStart(2, '0')} / {String(STORY_STEPS.length).padStart(2, '0')}
                </p>
                <h3 className="mt-2 font-display text-2xl font-extrabold tracking-[-0.03em] !text-white sm:text-3xl">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal-300 sm:text-[0.95rem]">{s.text}</p>
                <p className="mt-3 font-mono text-[0.55rem] uppercase tracking-[0.16em] text-charcoal-400">
                  Illustrative 3D assembly · not a HYCOTEX product
                </p>
              </div>
              {last && (
                <div className="pointer-events-auto flex flex-wrap gap-3">
                  <Link
                    to="/products"
                    className="inline-flex items-center gap-2 rounded-sm bg-teal-500 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-400"
                  >
                    Explore solutions <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/quotation"
                    className="inline-flex items-center gap-2 rounded-sm border border-white/25 px-5 py-3 text-sm font-semibold text-white hover:border-teal-400"
                  >
                    Request a quotation
                  </Link>
                </div>
              )}
            </div>
            <div className="mx-auto mt-6 flex max-w-7xl items-center gap-3">
              <div className="h-px flex-1 bg-white/15" aria-hidden="true">
                <div ref={barRef} className="h-px origin-left bg-teal-400" style={{ transform: 'scaleX(0)' }} />
              </div>
              <MoveDown className="h-3.5 w-3.5 text-charcoal-500" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
      <div id="after-pump-story" />
    </section>
  );
}

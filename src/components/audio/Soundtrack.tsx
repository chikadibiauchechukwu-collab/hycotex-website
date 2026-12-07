import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Music2, Pause, Play, Volume1, Volume2, VolumeX } from 'lucide-react';
import { useCookieConsent } from '@/context/CookieConsentContext';

/**
 * Optional cinematic ambience — generated live with the Web Audio API, so no
 * third-party recording is shipped or streamed. It is OFF by default, never
 * autoplays, and the Web Audio context is only created after a deliberate click.
 * State lives in the header, which persists across routes, so playback is not
 * interrupted by navigation.
 */

const STORAGE_KEY = 'hycotex:sound';

interface Prefs {
  volume: number;
  muted: boolean;
}

function readPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Prefs>;
      return {
        volume: typeof parsed.volume === 'number' ? Math.min(1, Math.max(0, parsed.volume)) : 0.35,
        muted: !!parsed.muted,
      };
    }
  } catch {
    /* storage may be unavailable */
  }
  return { volume: 0.35, muted: false };
}

function Equalizer({ active }: { active: boolean }) {
  return (
    <span className="flex h-3.5 items-end gap-[2px]" aria-hidden="true">
      {[0.55, 1, 0.7, 0.9].map((h, i) => (
        <span
          key={i}
          className={`w-[2px] origin-bottom rounded-full bg-current ${active ? 'animate-equalize' : ''}`}
          style={{ height: `${h * 100}%`, animationDelay: `${i * 0.14}s`, transform: active ? undefined : 'scaleY(0.3)' }}
        />
      ))}
    </span>
  );
}

export function Soundtrack() {
  const { preferences, hasValidConsent } = useCookieConsent();
  const functionalAllowed = hasValidConsent && preferences.functional;
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [prefs, setPrefs] = useState<Prefs>(() =>
    functionalAllowed ? readPrefs() : { volume: 0.35, muted: false },
  );
  const [ready, setReady] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const stopRef = useRef<Array<() => void>>([]);
  const timerRef = useRef<number | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  // Functional storage is optional. It is written only while the visitor has
  // granted functional consent, and the old preference is removed when that
  // consent is absent or withdrawn.
  useEffect(() => {
    if (!functionalAllowed) {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        /* storage may be unavailable */
      }
      return;
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      /* ignore */
    }
  }, [prefs, functionalAllowed]);

  const targetGain = useCallback(() => (prefs.muted ? 0 : prefs.volume * 0.55), [prefs.muted, prefs.volume]);

  const buildGraph = useCallback(() => {
    if (ctxRef.current) return;
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    const ctx = new Ctor();
    ctxRef.current = ctx;

    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    masterRef.current = master;

    // Warm low-pass pad bus
    const bus = ctx.createBiquadFilter();
    bus.type = 'lowpass';
    bus.frequency.value = 620;
    bus.Q.value = 0.6;
    bus.connect(master);

    // A minor 9th-ish drone: A2, E3, C4, G4, B4 — quiet, wide, slow.
    const voices: Array<{ freq: number; type: OscillatorType; gain: number; detune: number }> = [
      { freq: 55, type: 'sine', gain: 0.34, detune: -4 },
      { freq: 82.41, type: 'sine', gain: 0.2, detune: 3 },
      { freq: 130.81, type: 'triangle', gain: 0.1, detune: -6 },
      { freq: 196, type: 'sine', gain: 0.075, detune: 5 },
      { freq: 246.94, type: 'sine', gain: 0.05, detune: -3 },
    ];

    for (const v of voices) {
      const osc = ctx.createOscillator();
      osc.type = v.type;
      osc.frequency.value = v.freq;
      osc.detune.value = v.detune;

      // slow amplitude drift so the pad breathes
      const amp = ctx.createGain();
      amp.gain.value = v.gain;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.045 + Math.random() * 0.04;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = v.gain * 0.45;
      lfo.connect(lfoGain).connect(amp.gain);

      osc.connect(amp).connect(bus);
      osc.start();
      lfo.start();

      stopRef.current.push(() => {
        try {
          osc.stop();
          lfo.stop();
        } catch {
          /* already stopped */
        }
      });
    }

    // Filter sweep — one very slow cycle.
    const sweep = ctx.createOscillator();
    sweep.frequency.value = 0.018;
    const sweepGain = ctx.createGain();
    sweepGain.gain.value = 210;
    sweep.connect(sweepGain).connect(bus.frequency);
    sweep.start();
    stopRef.current.push(() => {
      try {
        sweep.stop();
      } catch {
        /* already stopped */
      }
    });

    setReady(true);
  }, []);

  const play = useCallback(() => {
    buildGraph();
    const ctx = ctxRef.current;
    const master = masterRef.current;
    if (!ctx || !master) return;
    void ctx.resume();
    if (timerRef.current) window.clearTimeout(timerRef.current);
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
    master.gain.linearRampToValueAtTime(targetGain(), ctx.currentTime + 2.4);
    setPlaying(true);
  }, [buildGraph, targetGain]);

  const pause = useCallback(() => {
    const ctx = ctxRef.current;
    const master = masterRef.current;
    if (!ctx || !master) {
      setPlaying(false);
      return;
    }
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.7);
    setPlaying(false);
    timerRef.current = window.setTimeout(() => {
      if (ctx.state === 'running') void ctx.suspend();
    }, 900);
  }, []);

  const toggle = () => (playing ? pause() : play());

  // volume / mute live updates (with a smooth ramp)
  useEffect(() => {
    const ctx = ctxRef.current;
    const master = masterRef.current;
    if (!ctx || !master || !playing) return;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
    master.gain.linearRampToValueAtTime(targetGain(), ctx.currentTime + 0.6);
  }, [targetGain, playing]);

  // close on outside click / Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      stopRef.current.forEach((fn) => fn());
      stopRef.current = [];
      void ctxRef.current?.close();
      ctxRef.current = null;
    },
    [],
  );

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Soundtrack controls"
        aria-expanded={open}
        aria-controls="soundtrack-panel"
        className={`inline-flex h-10 items-center gap-2 rounded-sm border px-2.5 transition-colors ${
          playing
            ? 'border-teal-400/60 bg-teal-500/15 text-teal-200'
            : 'border-white/15 text-charcoal-200 hover:border-white/35 hover:text-white'
        }`}
      >
        {playing ? <Equalizer active /> : <Music2 className="h-4 w-4" aria-hidden="true" />}
        <span className="hidden font-mono text-[0.6rem] uppercase tracking-[0.18em] xl:inline">
          {playing ? 'Sound on' : 'Sound'}
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id="soundtrack-panel"
            role="dialog"
            aria-label="Cinematic soundtrack"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="absolute right-0 top-full z-50 mt-3 w-[17rem] rounded-sm border border-white/12 bg-graphite-900/95 p-4 text-white shadow-deep backdrop-blur-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-teal-300">Ambience</p>
                <p className="mt-1 font-display text-sm font-semibold">HYCOTEX soundtrack</p>
              </div>
              <span className={`flex h-8 w-8 items-center justify-center rounded-sm border ${playing ? 'border-teal-400/50 text-teal-300' : 'border-white/15 text-charcoal-300'}`}>
                {playing ? <Equalizer active /> : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
              </span>
            </div>

            <p className="mt-2 text-[0.7rem] leading-relaxed text-charcoal-400">
              An original, generated ambient bed. Off by default; nothing plays until you press play.
            </p>

            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={toggle}
                className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-sm bg-teal-500 px-3 font-display text-xs font-semibold text-white transition-colors hover:bg-teal-400"
              >
                {playing ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
                {playing ? 'Pause' : 'Play'}
              </button>
              <button
                type="button"
                onClick={() => setPrefs((p) => ({ ...p, muted: !p.muted }))}
                aria-pressed={prefs.muted}
                aria-label={prefs.muted ? 'Unmute soundtrack' : 'Mute soundtrack'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-white/15 text-white transition-colors hover:border-teal-400"
              >
                {prefs.muted ? <VolumeX className="h-4 w-4" aria-hidden="true" /> : <Volume2 className="h-4 w-4" aria-hidden="true" />}
              </button>
            </div>

            <label className="mt-4 flex items-center gap-3 text-xs text-charcoal-300">
              <Volume1 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="sr-only">Volume</span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(prefs.volume * 100)}
                onChange={(e) => {
                  const volume = Number(e.target.value) / 100;
                  setPrefs((p) => ({ ...p, volume, muted: volume === 0 ? true : false }));
                }}
                className="h-1.5 w-full cursor-pointer accent-[#2F86FF]"
                aria-valuetext={`${Math.round(prefs.volume * 100)} percent`}
              />
              <span className="w-8 text-right font-mono tabular-nums text-[0.65rem]">{Math.round(prefs.volume * 100)}</span>
            </label>

            {!ready && playing && <p className="mt-3 text-[0.65rem] text-ember-300">Preparing audio…</p>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

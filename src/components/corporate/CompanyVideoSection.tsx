import { useRef, useState } from 'react';
import { Info, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { explainerFilm } from '@/data/explainerFilm';

const VIDEO_SRC = (import.meta.env.VITE_COMPANY_VIDEO_URL as string | undefined)?.trim() || explainerFilm.videoSrc;

/**
 * 16:9 corporate film section.
 *
 * The default film is a locally-rendered AI-presenter explainer ("Ada") that
 * introduces HYCOTEX and Letania Nigeria Limited — the businesses, what they
 * do, the problems they solve and how they operate. A supplied real film can
 * override it via VITE_COMPANY_VIDEO_URL.
 */
export function CompanyVideoSection() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [hasError, setHasError] = useState(false);

  const hasVideo = Boolean(VIDEO_SRC) && !hasError;

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el || !hasVideo) return;
    if (el.paused) {
      el.play().then(() => setPlaying(true)).catch(() => setHasError(true));
    } else {
      el.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setMuted(el.muted);
  };

  return (
    <section className="relative border-t border-white/10 bg-graphite-950 py-24 lg:py-32">
      <div className="pointer-events-none absolute inset-0 bg-blueprint opacity-30" aria-hidden="true" />
      <Container className="relative">
        <Reveal>
          <div className="max-w-3xl">
            <p className="font-mono text-[0.68rem] uppercase tracking-[0.22em] text-teal-300">
              Corporate film
            </p>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-teal-300 sm:text-4xl lg:text-5xl">
              MEET THE BUSINESSES. UNDERSTAND THE VISION.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-charcoal-300">
              {explainerFilm.presenter}, an AI-generated animated presenter, introduces HYCOTEX Nigeria
              Limited and Letania Nigeria Limited — what the businesses do, the real problems they
              solve, and how they operate from Port Harcourt. Her lip movement is generated from the
              narration itself, so the delivery stays in sync with every word.
            </p>
            <p className="mt-4 inline-flex items-start gap-2 text-xs leading-relaxed text-charcoal-400">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-charcoal-500" aria-hidden="true" />
              {explainerFilm.disclosure}
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.08} className="mt-10">
          <div className="relative aspect-video w-full overflow-hidden rounded-sm border border-white/10 bg-graphite-900">
            {hasVideo ? (
              <>
                <video
                  ref={videoRef}
                  src={VIDEO_SRC}
                  poster={explainerFilm.poster}
                  muted={muted}
                  playsInline
                  preload="metadata"
                  onEnded={() => setPlaying(false)}
                  onError={() => setHasError(true)}
                  className="h-full w-full object-cover"
                >
                  <track
                    kind="captions"
                    srcLang="en"
                    label="English"
                    src={explainerFilm.captions}
                    default
                  />
                </video>
                <div className="absolute inset-0 flex items-center justify-center bg-black/25 transition-opacity hover:bg-black/15">
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={playing ? 'Pause the HYCOTEX and Letania introduction film' : 'Play the HYCOTEX and Letania introduction film'}
                    className="inline-flex h-16 w-16 items-center justify-center rounded-full border border-white/25 bg-graphite-950/80 text-white backdrop-blur-sm transition-transform hover:scale-105 hover:border-teal-400"
                  >
                    {playing ? <Pause className="h-6 w-6" /> : <Play className="ml-0.5 h-6 w-6" />}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? 'Unmute film' : 'Mute film'}
                  className="absolute bottom-4 right-4 inline-flex h-10 w-10 items-center justify-center rounded-sm border border-white/15 bg-graphite-950/80 text-white backdrop-blur-sm transition-colors hover:border-teal-400"
                >
                  {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
              </>
            ) : (
              <div className="relative flex h-full w-full flex-col items-center justify-center p-6 text-center">
                <img
                  src={explainerFilm.poster}
                  alt="HYCOTEX and Letania Nigeria Limited introduction film poster, presented by Ada, the AI presenter"
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover opacity-40"
                />
                <div className="relative z-10 max-w-lg">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-white/20 bg-graphite-950/80 text-charcoal-200">
                    <Play className="ml-0.5 h-6 w-6" aria-hidden="true" />
                  </div>
                  <p className="mt-5 font-mono text-[0.68rem] uppercase tracking-[0.2em] text-orange-400">
                    Film temporarily unavailable
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal-200">
                    The introduction film could not load in this browser. The full chapter transcript
                    is available below.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <img
                src={explainerFilm.presenterImage}
                alt={`${explainerFilm.presenter}, the AI presenter`}
                width={36}
                height={36}
                loading="lazy"
                className="h-9 w-9 shrink-0 rounded-full border border-white/15 object-cover"
              />
              <p className="font-mono text-[0.6rem] uppercase tracking-[0.18em] text-charcoal-400">
                {explainerFilm.durationLabel} · {explainerFilm.chapters.length} chapters · Narrated by{' '}
                {explainerFilm.presenter} ({explainerFilm.presenterRole})
              </p>
            </div>
            <a
              href={explainerFilm.videoSrc}
              download
              className="font-mono text-[0.6rem] uppercase tracking-[0.18em] text-teal-300 transition-colors hover:text-white"
            >
              Download film
            </a>
          </div>
          <p className="mt-2 text-[0.65rem] leading-relaxed text-charcoal-400">
            {explainerFilm.lipSyncNote}
          </p>
        </Reveal>

        <Reveal delay={0.12} className="mt-10">
          <details className="group rounded-sm border border-white/10 bg-graphite-900/60 p-5 sm:p-6">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-white">
              <span>Chapter transcript — what the film explains</span>
              <span className="font-mono text-[0.6rem] uppercase tracking-[0.16em] text-charcoal-400 group-open:text-teal-300">
                {explainerFilm.chapters.length} chapters
              </span>
            </summary>
            <ol className="mt-6 space-y-5 border-t border-white/10 pt-6">
              {explainerFilm.chapters.map((chapter) => (
                <li key={chapter.number} className="grid gap-1.5 sm:grid-cols-[3rem_1fr] sm:gap-4">
                  <span className="font-mono text-[0.62rem] tracking-[0.18em] text-teal-400">{chapter.number}</span>
                  <div>
                    <p className="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-charcoal-400">{chapter.eyebrow}</p>
                    <p className="mt-1 font-display text-base font-semibold text-white">{chapter.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-charcoal-300">{chapter.caption}</p>
                  </div>
                </li>
              ))}
            </ol>
          </details>
        </Reveal>
      </Container>
    </section>
  );
}

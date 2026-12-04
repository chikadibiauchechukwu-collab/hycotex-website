import { useRef } from 'react';
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ImageTypeBadge } from '@/components/product/ImageTypeBadge';
import { media } from '@/config/media';
import { generalEnquiryLink } from '@/lib/whatsapp';

/**
 * SIGNATURE SECTION — a scroll-driven "dive" into the machinery presentation.
 *
 * As the visitor scrolls through this tall section, a sticky stage:
 *   1. starts with the machine framed in a small arch on a dark graphite field,
 *   2. clips the frame open (arch → full bleed) while the image scales up,
 *      tilting from a perspective angle to flat — the visitor is drawn "into"
 *      the equipment,
 *   3. floods the screen with studio silver, a deliberate dark → light
 *      transition into the next section.
 * On desktop the machine also tilts gently toward the pointer.
 *
 * With prefers-reduced-motion, a static composition replaces the animation.
 *
 * The image is brand ARTWORK, always labelled "Illustrative image".
 */
export function MachineryDive() {
  const reduce = useReducedMotion();
  if (reduce) return <StaticDive />;
  return <AnimatedDive />;
}

function Caption({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <div className="max-w-md rounded-sm border border-white/10 bg-graphite-950/85 p-5 text-white shadow-lift backdrop-blur-md sm:p-6">
      <p className="font-mono text-[0.68rem] uppercase tracking-[0.2em] text-teal-300">{eyebrow}</p>
      <h3 className="mt-2 text-xl font-bold !text-white sm:text-2xl">{title}</h3>
      {children && <div className="mt-3 text-sm leading-relaxed text-charcoal-200">{children}</div>}
    </div>
  );
}

function AnimatedDive() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const p = useSpring(scrollYProgress, { stiffness: 110, damping: 28, mass: 0.4 });

  // Frame: arch → full-bleed
  const clipPath = useTransform(p, [0.08, 0.62], [
    'inset(15% 27% 15% 27% round 999px 999px 28px 28px)',
    'inset(0% 0% 0% 0% round 0px 0px 0px 0px)',
  ]);
  // Machine: scales up, flattens out of perspective, drifts
  const scale = useTransform(p, [0, 0.62], [1, 1.9]);
  const rotateX = useTransform(p, [0, 0.55], [14, 0]);
  const imgY = useTransform(p, [0, 1], ['6%', '-4%']);
  // Depth layers moving at different speeds
  const ringRotate = useTransform(p, [0, 1], [0, 160]);
  const ringScale = useTransform(p, [0, 0.62], [1, 1.5]);
  const gridY = useTransform(p, [0, 1], ['0%', '-18%']);
  const glowOpacity = useTransform(p, [0, 0.3, 0.62], [0.9, 0.6, 0]);

  // Captions
  const c0 = useTransform(p, [0, 0.16, 0.26], [1, 1, 0]);
  const c1 = useTransform(p, [0.24, 0.34, 0.5, 0.6], [0, 1, 1, 0]);
  const c2 = useTransform(p, [0.62, 0.74], [0, 1]);
  const c2y = useTransform(p, [0.62, 0.74], [24, 0]);
  // The final call-to-action ignores taps/clicks until it has faded in.
  const c2Events = useTransform(p, (v) => (v > 0.7 ? 'auto' : 'none'));
  const progressScale = useTransform(p, [0, 1], [0, 1]);

  // Pointer tilt
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const tiltX = useSpring(useTransform(my, [-0.5, 0.5], [4, -4]), { stiffness: 120, damping: 20 });
  const tiltY = useSpring(useTransform(mx, [-0.5, 0.5], [-6, 6]), { stiffness: 120, damping: 20 });
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <section ref={ref} aria-labelledby="dive-title" className="on-dark relative h-[300vh] bg-graphite-950">
      <h2 id="dive-title" className="sr-only">
        A closer look at industrial machinery
      </h2>
      <div
        className="sticky top-0 h-screen min-h-[540px] overflow-hidden"
        onPointerMove={onMove}
        onPointerLeave={onLeave}
      >
        {/* Layer 0: engineering grid + teal glow (slow parallax) */}
        <motion.div style={{ y: gridY }} className="absolute -inset-x-0 -top-[10%] h-[130%] bg-blueprint" aria-hidden="true" />
        <motion.div
          style={{ opacity: glowOpacity }}
          className="absolute left-1/2 top-1/2 h-[46rem] w-[46rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal-500/20 blur-3xl"
          aria-hidden="true"
        />

        {/* Layer 1: the clipping frame that opens up */}
        <motion.div style={{ clipPath }} className="absolute inset-0 bg-studio" aria-hidden="true">
          {/* Layer 2: rotating gear ring behind the machine (depth) */}
          <motion.div
            style={{ rotate: ringRotate, scale: ringScale }}
            className="absolute left-1/2 top-1/2 h-[min(80vh,46rem)] w-[min(80vh,46rem)] -translate-x-1/2 -translate-y-1/2"
          >
            <svg viewBox="0 0 400 400" className="h-full w-full" fill="none">
              <circle cx="200" cy="200" r="186" stroke="#F26B1D" strokeOpacity="0.35" strokeWidth="14" strokeDasharray="22 16" />
              <circle cx="200" cy="200" r="160" stroke="#14171c" strokeOpacity="0.12" strokeWidth="1.5" />
              <circle cx="200" cy="200" r="132" stroke="#14171c" strokeOpacity="0.08" strokeWidth="1.5" strokeDasharray="3 8" />
            </svg>
          </motion.div>
        </motion.div>

        {/* Layer 3: the machine itself, clipped by the same frame */}
        <motion.div style={{ clipPath }} className="absolute inset-0">
          <div className="absolute inset-0 grid place-items-center [perspective:1100px]">
            <motion.div
              style={{ scale, rotateX, y: imgY, rotateY: tiltY }}
              className="will-change-transform [transform-style:preserve-3d]"
            >
              <motion.div style={{ rotateX: tiltX }}>
                <img
                  src={media.brandWinch.src}
                  alt={media.brandWinch.alt}
                  width={media.brandWinch.width}
                  height={media.brandWinch.height}
                  decoding="async"
                  className="block w-[min(44vw,420px)] min-w-[150px] max-w-none mix-blend-multiply drop-shadow-[0_30px_30px_rgba(12,14,18,0.35)]"
                />
              </motion.div>
            </motion.div>
          </div>
        </motion.div>

        {/* Corner brackets (HUD detail) */}
        <div className="pointer-events-none absolute inset-6 hidden sm:block" aria-hidden="true">
          {['left-0 top-0 border-l border-t', 'right-0 top-0 border-r border-t', 'left-0 bottom-0 border-b border-l', 'right-0 bottom-0 border-b border-r'].map((c) => (
            <span key={c} className={`absolute h-6 w-6 border-teal-400/70 ${c}`} />
          ))}
        </div>

        {/* Captions — each sits on its own dark chip so contrast never depends on the animated backdrop */}
        <motion.div style={{ opacity: c0 }} className="absolute inset-x-5 bottom-10 flex justify-center sm:bottom-14">
          <Caption eyebrow="01 · Look closer" title="Industrial equipment, up close." />
        </motion.div>

        <motion.div style={{ opacity: c1 }} className="absolute inset-x-5 bottom-10 flex justify-center sm:bottom-14">
          <Caption eyebrow="02 · Specified, not guessed" title="Every machine is quoted to your specification.">
            Tell us the duty, capacity and site conditions. We respond with a quotation or confirm price and availability.
          </Caption>
        </motion.div>

        <motion.div
          style={{ opacity: c2, y: c2y, pointerEvents: c2Events }}
          className="absolute inset-x-5 bottom-10 flex justify-center sm:inset-x-10 sm:bottom-14 sm:justify-start"
        >
          <div className="max-w-lg rounded-sm bg-graphite-950 p-6 text-white shadow-lift sm:p-8">
            <p className="font-mono text-[0.68rem] uppercase tracking-[0.2em] text-teal-300">03 · Pumps, machines, engineering</p>
            <h3 className="mt-2 text-2xl font-bold !text-white sm:text-3xl">Tell us what you need to move, lift or power.</h3>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button to="/quotation">
                Request a quotation <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button href={generalEnquiryLink} variant="outlineLight">
                Ask on WhatsApp
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Always-visible honesty label */}
        <div className="absolute left-5 top-5 z-10 flex flex-wrap items-center gap-2 sm:left-10 sm:top-8">
          <ImageTypeBadge image={{ type: media.brandWinch.type }} />
          <span className="rounded-sm bg-graphite-950/80 px-2 py-1 font-mono text-[0.68rem] uppercase tracking-wider text-charcoal-200">
            {media.brandWinch.note}
          </span>
        </div>

        {/* Scroll progress rail */}
        <div className="absolute bottom-0 left-0 h-0.5 w-full bg-white/10" aria-hidden="true">
          <motion.div style={{ scaleX: progressScale }} className="h-full origin-left bg-teal-400" />
        </div>
      </div>
    </section>
  );
}

/** Reduced-motion version: the same story, with no scroll-driven movement. */
function StaticDive() {
  return (
    <section aria-labelledby="dive-title" className="on-dark relative overflow-hidden bg-graphite-950 bg-blueprint py-20 text-white">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:px-10">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-teal-300">Look closer</p>
          <h2 id="dive-title" className="mt-3 text-3xl font-bold !text-white sm:text-4xl">
            Every machine is quoted to your specification.
          </h2>
          <p className="mt-4 max-w-md text-charcoal-200">
            Tell us the duty, capacity and site conditions. We respond with a quotation or confirm price and availability.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button to="/quotation">Request a quotation</Button>
            <Button href={generalEnquiryLink} variant="outlineLight">
              Ask on WhatsApp
            </Button>
          </div>
        </div>
        <figure>
          <div className="bg-studio overflow-hidden rounded-t-[999px] rounded-b-sm px-8 pb-10 pt-24">
            <img
              src={media.brandWinch.src}
              alt={media.brandWinch.alt}
              width={media.brandWinch.width}
              height={media.brandWinch.height}
              loading="lazy"
              decoding="async"
              className="mx-auto block h-auto w-full max-w-md mix-blend-multiply"
            />
          </div>
          <figcaption className="mt-3 flex flex-wrap items-center gap-2">
            <ImageTypeBadge image={{ type: media.brandWinch.type }} />
            <span className="text-xs text-charcoal-300">{media.brandWinch.note}</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

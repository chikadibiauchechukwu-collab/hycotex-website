import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { Container } from './Container';

interface PageHeroProps {
  eyebrow: string;
  title: string;
  intro?: ReactNode;
  children?: ReactNode;
  /** Large ghost index in the corner, e.g. "02". */
  index?: string;
}

const ease = [0.22, 1, 0.36, 1] as const;

/** Header band used at the top of every inner page. The fixed navigation floats above it. */
export function PageHero({ eyebrow, title, intro, children, index = '01' }: PageHeroProps) {
  return (
    <section className="on-dark relative overflow-hidden bg-graphite-950 text-white">
      <div className="pointer-events-none absolute inset-0 bg-blueprint opacity-70" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-teal-500/15 blur-[110px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-56 left-1/3 h-[28rem] w-[28rem] rounded-full bg-teal-700/20 blur-[120px]"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute right-6 top-28 hidden font-display text-[9rem] font-extrabold leading-none tracking-tighter text-white/[0.035] lg:block"
        aria-hidden="true"
      >
        {index}
      </span>

      <Container className="relative pb-16 pt-32 sm:pb-20 sm:pt-40">
        <motion.p
          initial={{ x: -8 }}
          animate={{ x: 0 }}
          transition={{ duration: 0.45, ease }}
          className="mb-5 flex items-center gap-3 font-mono text-[0.68rem] uppercase tracking-[0.24em] text-teal-300"
        >
          <span className="h-px w-8 bg-teal-400" aria-hidden="true" />
          {eyebrow}
        </motion.p>
        <motion.h1
          initial={{ y: 14 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.55, ease, delay: 0.04 }}
          className="max-w-4xl text-[2.6rem] font-extrabold leading-[1.02] tracking-[-0.04em] !text-white sm:text-6xl lg:text-[4.25rem]"
        >
          {title}
        </motion.h1>
        {intro && (
          <motion.p
            initial={{ y: 10 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.5, ease, delay: 0.12 }}
            className="mt-6 max-w-2xl text-base leading-relaxed text-charcoal-300 sm:text-lg"
          >
            {intro}
          </motion.p>
        )}
        {children && <div className="mt-9">{children}</div>}
      </Container>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-teal-500/60 to-transparent" aria-hidden="true" />
    </section>
  );
}

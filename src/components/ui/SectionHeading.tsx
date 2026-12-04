import type { ReactNode } from 'react';

interface SectionHeadingProps {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  tone?: 'light' | 'dark';
  align?: 'left' | 'center';
  /** Optional index shown before the eyebrow, e.g. "02". */
  index?: string;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
  tone = 'light',
  align = 'left',
  index,
  className = '',
}: SectionHeadingProps) {
  const dark = tone === 'dark';
  return (
    <div className={`max-w-2xl ${align === 'center' ? 'mx-auto text-center' : ''} ${className}`}>
      {eyebrow && (
        <p
          className={`mb-4 flex items-center gap-3 font-mono text-[0.68rem] font-medium uppercase tracking-[0.24em] ${
            dark ? 'text-teal-300' : 'text-teal-700'
          } ${align === 'center' ? 'justify-center' : ''}`}
        >
          {index && <span className={dark ? 'text-charcoal-400' : 'text-charcoal-500'}>{index}</span>}
          <span className={`h-px w-8 ${dark ? 'bg-teal-400/70' : 'bg-teal-600/60'}`} aria-hidden="true" />
          {eyebrow}
        </p>
      )}
      <h2
        className={`text-[2rem] font-bold leading-[1.06] tracking-[-0.035em] sm:text-[2.75rem] ${
          dark ? '!text-white' : '!text-graphite-950'
        }`}
      >
        {title}
      </h2>
      {intro && (
        <p className={`mt-5 text-base leading-relaxed sm:text-[1.06rem] ${dark ? 'text-charcoal-300' : 'text-charcoal-600'}`}>
          {intro}
        </p>
      )}
    </div>
  );
}

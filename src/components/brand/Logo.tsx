import { siteConfig } from '@/config/site';

interface LogoProps {
  /** "light" for use on graphite backgrounds, "dark" for light backgrounds. */
  tone?: 'light' | 'dark';
  className?: string;
  showTagline?: boolean;
}

/**
 * HYCOTEX brand mark: a precision geometry combining a containment ring,
 * an engineering arc and an orange calibration point. The wordmark is set in
 * Sora with wide industrial tracking.
 */
export function LogoMark({ className = 'h-10 w-10', tone = 'dark' }: { className?: string; tone?: 'light' | 'dark' }) {
  const ring = tone === 'light' ? '#C6CDD6' : '#151B24';
  const inner = tone === 'light' ? '#FFFFFF' : '#080B10';
  return (
    <svg viewBox="0 0 48 48" className={className} role="img" aria-label="HYCOTEX mark" fill="none">
      <path
        d="M24 3.5 40.9 13.25v21.5L24 44.5 7.1 34.75v-21.5L24 3.5Z"
        stroke={ring}
        strokeWidth="1.5"
        opacity="0.55"
      />
      <path d="M24 9 35.7 15.75v14.5L24 37 12.3 30.25v-14.5L24 9Z" fill={inner} stroke={ring} strokeWidth="2" />
      <path d="M16.5 18.5v9M31.5 18.5v9M16.5 23h15" stroke={ring} strokeWidth="2.4" strokeLinecap="square" />
      <path d="M12.3 30.25 24 37l11.7-6.75" stroke="#075DE8" strokeWidth="2.4" strokeLinecap="square" />
      <circle cx="35.7" cy="15.75" r="2.4" fill="#FF791F" />
    </svg>
  );
}

export function Logo({ tone = 'dark', className = '', showTagline = false }: LogoProps) {
  const text = tone === 'light' ? 'text-white' : 'text-graphite-900';
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <LogoMark tone={tone} className="h-9 w-9 shrink-0 sm:h-10 sm:w-10" />
      <span className="flex flex-col leading-none">
        <span className={`font-display text-[1.35rem] font-extrabold tracking-[-0.03em] ${text}`}>
          {siteConfig.shortName}
        </span>
        <span
          className={`mt-1.5 font-mono text-[0.55rem] font-medium uppercase tracking-[0.3em] ${
            tone === 'light' ? 'text-silver' : 'text-charcoal-600'
          }`}
        >
          Industrial Engineering
        </span>
        {showTagline && (
          <span className={`mt-2 text-xs ${tone === 'light' ? 'text-charcoal-300' : 'text-charcoal-600'}`}>
            {siteConfig.tagline}
          </span>
        )}
      </span>
    </span>
  );
}

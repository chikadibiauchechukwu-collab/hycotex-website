import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';

/** Legacy variant names (`gold`, `navy`) are kept so existing pages keep working. */
type Variant = 'gold' | 'navy' | 'primary' | 'secondary' | 'outline' | 'outlineLight' | 'ghost' | 'whatsapp';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps {
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
  /** Internal route. */
  to?: string;
  /** External URL (opens in a new tab). */
  href?: string;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  'aria-label'?: string;
}

const base =
  'group relative inline-flex select-none items-center justify-center gap-2 overflow-hidden rounded-sm font-display font-semibold tracking-[0.02em] transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0';

/* A soft light sweep that crosses the button on hover. */
const shine =
  "before:pointer-events-none before:absolute before:inset-y-0 before:-left-1/3 before:w-1/4 before:-skew-x-12 before:bg-white/30 before:opacity-0 before:transition-all before:duration-700 hover:before:left-[120%] hover:before:opacity-100";

const variants: Record<Variant, string> = {
  gold: `bg-teal-500 text-white shadow-[0_10px_30px_-12px_rgba(7,93,232,0.7)] hover:bg-teal-400 ${shine}`,
  primary: `bg-teal-500 text-white shadow-[0_10px_30px_-12px_rgba(7,93,232,0.7)] hover:bg-teal-400 ${shine}`,
  navy: `bg-graphite-900 text-white hover:bg-graphite-800 ${shine}`,
  secondary: `bg-white text-graphite-950 hover:bg-mist-100 ${shine}`,
  outline:
    'border border-graphite-900/20 bg-transparent text-graphite-900 hover:border-teal-600 hover:bg-graphite-950 hover:text-white',
  outlineLight: 'border border-white/25 bg-white/[0.03] text-white backdrop-blur-sm hover:border-teal-400 hover:bg-white/[0.08] hover:text-white',
  ghost: 'text-graphite-900 hover:bg-graphite-950/5',
  whatsapp: `bg-[#169C49] text-white shadow-[0_10px_30px_-12px_rgba(22,156,73,0.65)] hover:bg-[#1EB958] hover:shadow-[0_14px_34px_-10px_rgba(30,185,88,0.75)] ${shine}`,
};

const sizes: Record<Size, string> = {
  sm: 'px-4 py-2 text-xs',
  md: 'px-5 py-3 text-sm',
  lg: 'px-7 py-4 text-sm sm:text-base',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  to,
  href,
  onClick,
  type = 'button',
  disabled,
  ...rest
}: ButtonProps) {
  const cls = `${base} ${variants[variant]} ${sizes[size]} ${className}`;
  const aria = rest['aria-label'] ? { 'aria-label': rest['aria-label'] } : {};

  if (to) {
    return (
      <Link to={to} onClick={onClick} className={cls} {...aria}>
        {children}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} onClick={onClick} className={cls} target="_blank" rel="noopener noreferrer" {...aria}>
        {children}
      </a>
    );
  }
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={cls} {...aria}>
      {children}
    </button>
  );
}

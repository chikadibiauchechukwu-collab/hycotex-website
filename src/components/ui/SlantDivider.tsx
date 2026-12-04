interface SlantDividerProps {
  /** Tailwind text-colour class (e.g. "text-mist-50") with the colour of the NEIGHBOURING section that the angled edge cuts into this one. */
  fill: string;
  /** Place at the top of a section (default) or the bottom of the one above. */
  position?: 'top' | 'bottom';
  /** Slope direction. */
  flip?: boolean;
}

/**
 * An angled edge for dark↔light section transitions. Absolutely positioned,
 * so the parent section must be `relative`.
 */
export function SlantDivider({ fill, position = 'top', flip = false }: SlantDividerProps) {
  const points = flip ? '0,0 100,10 0,10' : '0,10 100,0 100,10';
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 10"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute inset-x-0 z-10 block h-8 w-full sm:h-14 ${fill} ${
        position === 'top' ? '-top-px rotate-180' : '-bottom-px'
      }`}
    >
      <polygon points={points} fill="currentColor" />
    </svg>
  );
}

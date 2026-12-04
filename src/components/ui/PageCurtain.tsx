import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { LogoMark } from '@/components/brand/Logo';

/** Module-level so React StrictMode's double render still sees "first load" correctly. */
let booted = false;

/**
 * Cinematic transition. On first load: a graphite curtain with the HYCOTEX mark
 * lifts away. On every route change: the curtain wipes upward to reveal the new page.
 * Never blocks input (pointer-events none) and is skipped under reduced motion.
 */
export function PageCurtain() {
  const { pathname } = useLocation();
  const reduce = useReducedMotion();
  const isFirst = !booted;
  useEffect(() => {
    booted = true;
  }, []);
  if (reduce) return null;

  return (
    <motion.div
      key={pathname}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center bg-graphite-950"
      style={{ transformOrigin: 'top' }}
      initial={{ scaleY: 1 }}
      animate={{ scaleY: 0 }}
      transition={{ duration: isFirst ? 0.7 : 0.45, delay: isFirst ? 0.45 : 0.02, ease: [0.76, 0, 0.24, 1] }}
    >
      <motion.div
        initial={{ opacity: 1, scale: 1 }}
        animate={{ opacity: 0, scale: 0.8 }}
        transition={{ duration: isFirst ? 0.5 : 0.2, delay: isFirst ? 0.2 : 0 }}
        className="flex flex-col items-center gap-4"
      >
        <LogoMark tone="light" className="h-14 w-14" />
        <span className="block h-px w-24 origin-left bg-teal-400" />
      </motion.div>
    </motion.div>
  );
}

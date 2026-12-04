import { motion, useScroll, useSpring } from 'framer-motion';

/** Thin electric-blue reading-progress bar fixed to the very top of the viewport. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 28, mass: 0.3 });
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-gradient-to-r from-teal-600 via-teal-400 to-ember-500 shadow-[0_0_12px_rgba(47,134,255,0.8)]"
    />
  );
}

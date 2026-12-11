import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [visible, setVisible] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const springX = useSpring(mouseX, { damping: 28, stiffness: 320, mass: 0.4 });
  const springY = useSpring(mouseY, { damping: 28, stiffness: 320, mass: 0.4 });

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    setEnabled(true);

    const onMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setVisible(true);
      const target = e.target as HTMLElement | null;
      const interactive = Boolean(
        target?.closest('a, button, input, select, textarea, [data-tilt-card="true"]')
      );
      setHovering(interactive);
    };

    const onLeave = () => setVisible(false);

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [mouseX, mouseY]);

  if (!enabled || !visible) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[100] hidden lg:block" aria-hidden="true">
      <motion.div
        style={{ x: springX, y: springY }}
        animate={{
          scale: hovering ? 1.75 : 1,
          borderColor: hovering ? 'rgba(163, 177, 138, 0.9)' : 'rgba(52, 78, 65, 0.45)',
          backgroundColor: hovering ? 'rgba(163, 177, 138, 0.14)' : 'transparent',
        }}
        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        className="fixed top-0 left-0 -ml-4 -mt-4 h-8 w-8 rounded-full border will-change-transform"
      />
      <motion.div
        style={{ x: mouseX, y: mouseY }}
        animate={{ scale: hovering ? 0.5 : 1 }}
        transition={{ duration: 0.12 }}
        className="fixed top-0 left-0 -ml-1 -mt-1 h-2 w-2 rounded-full bg-[#344E41] will-change-transform"
      />
    </div>
  );
}

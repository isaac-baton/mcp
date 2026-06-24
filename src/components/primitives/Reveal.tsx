import type { CSSProperties, ElementType, ReactNode } from 'react';
import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { SPRING_SOFT, REVEAL_VIEWPORT } from './motion';

export interface RevealProps {
  children: ReactNode;
  /** Element to render as. Default 'div'. */
  as?: ElementType;
  /** Initial downward offset in px. Default 24. Headlines 28, lines 14. */
  y?: number;
  /** Extra delay (s) before this element animates in. Default 0. */
  delay?: number;
  /** Fraction of element that must be visible to trigger. Default 0.2. */
  amount?: number;
  /**
   * Add a blur-in (8px -> 0). Reserve for hero + section HEADLINES only — blur
   * on long body text is expensive. Use on <=2 elements per section.
   */
  blur?: boolean;
  className?: string;
  style?: CSSProperties;
}

/**
 * The single scroll-reveal primitive for the whole site. Wraps a framer-motion
 * element with the global hidden→visible variant, fires once on scroll-into-view
 * via whileInView, and honors prefers-reduced-motion by rendering its children
 * in their final state with no transform/opacity transition.
 *
 * Entrance uses SPRING_SOFT (shared) so reveals settle with a crafted spring,
 * not a uniform tween. Animates ONLY transform + opacity (+ filter when blur).
 */
export default function Reveal({
  children,
  as = 'div',
  y = 24,
  delay = 0,
  amount = 0.2,
  blur = false,
  className,
  style,
}: RevealProps) {
  const reduce = useReducedMotion();
  const MotionTag = motion[as as keyof typeof motion] as typeof motion.div;

  if (reduce) {
    const StaticTag = as as ElementType;
    return (
      <StaticTag className={className} style={style}>
        {children}
      </StaticTag>
    );
  }

  const variants: Variants = {
    hidden: { opacity: 0, y, ...(blur ? { filter: 'blur(8px)' } : {}) },
    visible: {
      opacity: 1,
      y: 0,
      ...(blur ? { filter: 'blur(0px)' } : {}),
      transition: { ...SPRING_SOFT, delay },
    },
  };

  return (
    <MotionTag
      className={className}
      style={style}
      variants={variants}
      initial="hidden"
      whileInView="visible"
      viewport={{ ...REVEAL_VIEWPORT, amount }}
    >
      {children}
    </MotionTag>
  );
}

import type { CSSProperties, ElementType, ReactNode } from 'react';
import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { SPRING_SOFT, REVEAL_VIEWPORT } from './motion';

export interface RevealGroupProps {
  children: ReactNode;
  as?: ElementType;
  /** Delay between each child's reveal (s). Default 0.06 — a true cascade. */
  stagger?: number;
  /** Delay before the first child reveals (s). Default 0.04. */
  delayChildren?: number;
  /** Fraction of the group that must be visible to trigger. Default 0.2. */
  amount?: number;
  className?: string;
  style?: CSSProperties;
}

export interface RevealItemProps {
  children: ReactNode;
  as?: ElementType;
  /** Initial downward offset in px. Default 24. */
  y?: number;
  /** Blur-in (8px -> 0). Reserve for headline-level items only. */
  blur?: boolean;
  className?: string;
  style?: CSSProperties;
}

/**
 * Staggered reveal container. The parent owns the whileInView trigger and the
 * stagger timeline; each <RevealItem> child inherits the timing via variants so
 * siblings ripple in a true cascade (they do NOT all land together).
 * Use for stat strips, tier/agent card rows, and persona chip rows.
 *
 * Reduced motion: renders all children static, no stagger, no transform.
 */
export function RevealGroup({
  children,
  as = 'div',
  stagger = 0.06,
  delayChildren = 0.04,
  amount = 0.2,
  className,
  style,
}: RevealGroupProps) {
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

  const container: Variants = {
    hidden: {},
    visible: {
      transition: { staggerChildren: stagger, delayChildren },
    },
  };

  return (
    <MotionTag
      className={className}
      style={style}
      variants={container}
      initial="hidden"
      whileInView="visible"
      viewport={{ ...REVEAL_VIEWPORT, amount }}
    >
      {children}
    </MotionTag>
  );
}

/**
 * A single staggered child. Must be rendered inside a <RevealGroup>; it reads
 * the parent's hidden/visible state through the variants timeline. Entrance uses
 * the shared SPRING_SOFT so cascade items settle with a spring, not a tween.
 */
export function RevealItem({ children, as = 'div', y = 24, blur = false, className, style }: RevealItemProps) {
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

  const item: Variants = {
    hidden: { opacity: 0, y, ...(blur ? { filter: 'blur(8px)' } : {}) },
    visible: {
      opacity: 1,
      y: 0,
      ...(blur ? { filter: 'blur(0px)' } : {}),
      transition: SPRING_SOFT,
    },
  };

  return (
    <MotionTag className={className} style={style} variants={item}>
      {children}
    </MotionTag>
  );
}

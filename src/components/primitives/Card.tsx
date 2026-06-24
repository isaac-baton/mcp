import type { CSSProperties, ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { SPRING_SNAP } from './motion';

export interface CardProps {
  children: ReactNode;
  /** When true, lifts on hover with a tactile spring + shadow ramp. Default false. */
  interactive?: boolean;
  className?: string;
  style?: CSSProperties;
}

/**
 * The single source for surface cards across tiers, agents, and source/consumer
 * tiles. When interactive, it adds a tactile hover micro-interaction (y:-4 +
 * scale:1.008 + lg shadow + border-strong) and a whileTap press (scale:0.99),
 * all on the shared SPRING_SNAP for tactility. Reduced motion disables it.
 *
 * Surfaces stay white/surface; red is never a fill here.
 */
export default function Card({ children, interactive = false, className, style }: CardProps) {
  const reduce = useReducedMotion();

  const base: CSSProperties = {
    background: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-lg)',
    boxShadow: 'var(--shadow-sm)',
    ...style,
  };

  if (!interactive || reduce) {
    return (
      <div className={className} style={base}>
        {children}
      </div>
    );
  }

  // Transform (y + scale) rides the compositor via the framer spring; the
  // paint-bound shadow/border change is handed to a CSS transition on the same
  // element (rds-card--interactive) so the hover never repaints every frame.
  return (
    <motion.div
      className={`rds-card--interactive ${className ?? ''}`}
      style={base}
      whileHover={{ y: -4, scale: 1.008 }}
      whileTap={{ scale: 0.99 }}
      transition={SPRING_SNAP}
    >
      {children}
    </motion.div>
  );
}

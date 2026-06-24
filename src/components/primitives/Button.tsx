import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { SPRING_SNAP } from './motion';

export interface ButtonProps {
  variant: 'primary' | 'secondary' | 'ghost';
  size?: 'md' | 'lg';
  /** Renders an <a> when set. */
  href?: string;
  onClick?: () => void;
  iconRight?: ReactNode;
  children: ReactNode;
  disabled?: boolean;
  className?: string;
}

/**
 * primary  = Ryder-red fill (reserved red role #3) — the only filled-red
 *            element besides the cite check. Hover lifts (y:-1) with an accent
 *            shadow + a quiet sheen sweep; press dips (scale:0.97).
 * secondary= surface bg + strong border, ink text.
 * ghost    = transparent, body text, underline-on-hover.
 * Renders <a> when href is set, <button> otherwise. All press/lift collapses to
 * static under prefers-reduced-motion (SPRING_SNAP + sheen are gated off).
 */
export default function Button({
  variant,
  size = 'md',
  href,
  onClick,
  iconRight,
  children,
  disabled = false,
  className = '',
  ...rest
}: ButtonProps) {
  const reduce = useReducedMotion();

  const sizeStyle =
    size === 'lg'
      ? { padding: '0.875rem 1.5rem', fontSize: 'var(--text-body)' }
      : { padding: '0.625rem 1.125rem', fontSize: 'var(--text-sm)' };

  const base: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 'var(--space-2)',
    borderRadius: 'var(--radius-md)',
    fontWeight: 600,
    lineHeight: 1.2,
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    transition:
      'background var(--dur-fast) var(--ease-out), border-color var(--dur-fast) var(--ease-out), box-shadow var(--dur-fast) var(--ease-out)',
    border: '1px solid transparent',
    ...sizeStyle,
  };

  // The primary CTA gets the sheen sweep wrapper (CSS-driven, reduced-motion
  // safe via index.css) + an accent-shadow hover lift.
  const sheenClass = variant === 'primary' && !reduce ? ' rds-sheen' : '';
  const variantClass = `rds-btn rds-btn--${variant}${sheenClass}`;

  const content = (
    <>
      {children}
      {iconRight ? (
        <span aria-hidden style={{ display: 'inline-flex' }}>
          {iconRight}
        </span>
      ) : null}
    </>
  );

  // Motion micro-interactions per variant. Transform/shadow only.
  const interactive = !disabled && !reduce;
  const hover = interactive
    ? variant === 'primary'
      ? { y: -1, boxShadow: 'var(--shadow-accent)' }
      : { y: -1 }
    : undefined;
  const tap = interactive ? { scale: 0.97 } : undefined;
  const motionProps = interactive
    ? { whileHover: hover, whileTap: tap, transition: SPRING_SNAP }
    : {};

  if (href && !disabled) {
    return (
      <motion.a
        href={href}
        className={`${variantClass} ${className}`}
        style={base}
        onClick={onClick}
        {...motionProps}
        {...rest}
      >
        {content}
      </motion.a>
    );
  }

  return (
    <motion.button
      type="button"
      className={`${variantClass} ${className}`}
      style={base}
      onClick={onClick}
      disabled={disabled}
      {...motionProps}
      {...rest}
    >
      {content}
    </motion.button>
  );
}

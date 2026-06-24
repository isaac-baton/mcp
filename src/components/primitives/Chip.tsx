import type { ReactNode } from 'react';

export interface ChipProps {
  children: ReactNode;
  onClick?: () => void;
  /** Selected state for the console question presets. NOT red. */
  selected?: boolean;
  /** Render the label in mono (used for ask-it-anything question presets). */
  mono?: boolean;
  /** Element type. 'button' is interactive (hover lift + focus ring). */
  as?: 'button' | 'span';
  className?: string;
}

/**
 * Pill primitive. Surface-sunken rest bg, hairline border. Interactive
 * variant (as="button") shows a hover lift + focus ring. Never red.
 */
export default function Chip({
  children,
  onClick,
  selected = false,
  mono = false,
  as = 'button',
  className = '',
  ...rest
}: ChipProps) {
  const style: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 'var(--space-2)',
    padding: '0.4375rem 0.75rem',
    // Mono presets carry long question text that wraps to 2–3 lines; a pill
    // radius would stretch into a lozenge, so they use a medium radius. Short
    // sans chips keep the pill.
    borderRadius: mono ? 'var(--radius-md)' : 'var(--radius-pill)',
    border: `1px solid ${selected ? 'var(--color-border-strong)' : 'var(--color-border)'}`,
    background: selected ? 'var(--color-surface)' : 'var(--color-surface-sunken)',
    color: selected ? 'var(--color-ink)' : 'var(--color-body)',
    fontFamily: mono ? 'var(--font-mono)' : 'var(--font-sans)',
    fontSize: mono ? 'var(--text-mono)' : 'var(--text-sm)',
    lineHeight: 1.3,
    fontWeight: selected ? 600 : 500,
    textAlign: 'left',
    transition:
      'transform var(--dur-fast) var(--ease-out), border-color var(--dur-fast) var(--ease-out), background var(--dur-fast) var(--ease-out)',
  };

  if (as === 'span') {
    return (
      <span className={`rds-chip ${className}`} style={style} {...rest}>
        {children}
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`rds-chip rds-chip--interactive ${className}`}
      style={style}
      {...rest}
    >
      {children}
    </button>
  );
}

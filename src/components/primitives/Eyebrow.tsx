import type { ReactNode } from 'react';

export interface EyebrowProps {
  children: ReactNode;
  /** 'muted' (default) or 'accent' (reserved — use sparingly). */
  color?: 'muted' | 'accent';
  className?: string;
}

/**
 * Uppercase label that precedes every section headline
 * (e.g. "THE PROBLEM", "THE BIG IDEA").
 */
export default function Eyebrow({ children, color = 'muted', className = '', ...rest }: EyebrowProps) {
  return (
    <p
      className={`uppercase ${className}`}
      style={{
        fontSize: 'var(--text-eyebrow)',
        lineHeight: 'var(--text-eyebrow-lh)',
        letterSpacing: '0.04em',
        fontWeight: 600,
        color: color === 'accent' ? 'var(--color-accent)' : 'var(--color-muted)',
      }}
      {...rest}
    >
      {children}
    </p>
  );
}

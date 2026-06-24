import type { ReactNode } from 'react';

export interface BadgeProps {
  /** risk = reserved red role #2. ok/warn = functional. roadmap = dashed. */
  tone: 'risk' | 'ok' | 'warn' | 'neutral' | 'roadmap';
  children: ReactNode;
  /** Render a small leading dot/glyph appropriate to the tone. */
  icon?: boolean;
  className?: string;
}

const TONES: Record<
  BadgeProps['tone'],
  { color: string; bg: string; border: string; dot: string; dashed?: boolean }
> = {
  risk: { color: 'var(--color-accent)', bg: 'var(--color-accent-tint)', border: 'transparent', dot: 'var(--color-accent)' },
  ok: { color: 'var(--color-ok)', bg: 'var(--color-ok-tint)', border: 'transparent', dot: 'var(--color-ok)' },
  warn: { color: 'var(--color-warn)', bg: 'var(--color-warn-tint)', border: 'transparent', dot: 'var(--color-warn)' },
  neutral: { color: 'var(--color-muted)', bg: 'var(--color-surface-sunken)', border: 'transparent', dot: 'var(--color-muted)' },
  roadmap: { color: 'var(--color-faint)', bg: 'transparent', border: 'var(--color-border-strong)', dot: 'var(--color-faint)', dashed: true },
};

/**
 * Status badge. risk is the only red role here (red on accent-tint).
 * "On-track / on-time / confirmed" should use tone="ok" (green), NOT risk.
 */
export default function Badge({ tone, children, icon = false, className = '', ...rest }: BadgeProps) {
  const t = TONES[tone];
  return (
    <span
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 'var(--space-1)',
        padding: '0.1875rem 0.5rem',
        borderRadius: 'var(--radius-sm)',
        fontSize: 'var(--text-cap)',
        lineHeight: 'var(--text-cap-lh)',
        fontWeight: 500,
        color: t.color,
        background: t.bg,
        border: `1px ${t.dashed ? 'dashed' : 'solid'} ${t.border}`,
      }}
      {...rest}
    >
      {icon ? (
        <span
          aria-hidden
          style={{ width: 6, height: 6, borderRadius: '50%', background: t.dot, display: 'inline-block' }}
        />
      ) : null}
      {children}
    </span>
  );
}

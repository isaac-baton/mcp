import type { PersonaId } from '../../data/personas';

export interface LockMotifProps {
  canSee: string[];
  cannotSee: string[];
  persona: PersonaId;
  className?: string;
}

/**
 * Permission scope card: a lock glyph + two short lists
 * ("Sees" / "Never"). Quiet, neutral styling — the lock glyph is muted, NOT
 * red. Permission scope is reassurance, not alarm.
 */
export default function LockMotif({ canSee, cannotSee, className = '' }: LockMotifProps) {
  return (
    <div
      className={className}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-4)',
        padding: 'var(--space-5)',
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-lg)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
        <LockGlyph />
        <span
          style={{
            fontSize: 'var(--text-cap)',
            fontWeight: 600,
            color: 'var(--color-muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
          }}
        >
          Scoped to you
        </span>
      </div>

      <div style={{ display: 'grid', gap: 'var(--space-4)' }}>
        <ScopeList label="Sees" items={canSee} positive />
        <ScopeList label="Never" items={cannotSee} positive={false} />
      </div>
    </div>
  );
}

function ScopeList({ label, items, positive }: { label: string; items: string[]; positive: boolean }) {
  return (
    <div>
      <p
        style={{
          fontSize: 'var(--text-cap)',
          fontWeight: 600,
          color: positive ? 'var(--color-ok)' : 'var(--color-faint)',
          marginBottom: 'var(--space-2)',
        }}
      >
        {label}
      </p>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 'var(--space-1)' }}>
        {items.map((item) => (
          <li
            key={item}
            style={{
              fontSize: 'var(--text-sm)',
              color: positive ? 'var(--color-body)' : 'var(--color-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-2)',
            }}
          >
            <span aria-hidden style={{ color: positive ? 'var(--color-ok)' : 'var(--color-faint)' }}>
              {positive ? '+' : '–'}
            </span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function LockGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden style={{ color: 'var(--color-muted)' }}>
      <rect x="3" y="7" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
      <path d="M5 7V5a3 3 0 0 1 6 0v2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

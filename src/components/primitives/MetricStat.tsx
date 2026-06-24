export interface MetricStatProps {
  /** Big figure or short phrase, e.g. "4 hrs → 90 sec". Ink, never red. */
  value: string;
  label: string;
  /** Provenance footnote in mono. */
  footnote?: string;
  trend?: 'up' | 'down' | 'flat';
  className?: string;
}

/**
 * Big tabular-nums figure with a muted label and an optional mono provenance
 * footnote. Used for persona outcome metrics and Problem-section cost figures.
 * Value is ink, never red.
 */
export default function MetricStat({ value, label, footnote, trend, className = '', ...rest }: MetricStatProps) {
  return (
    <div className={className} {...rest}>
      <div
        className="tnum"
        style={{
          fontSize: 'var(--text-h1)',
          lineHeight: 'var(--text-h1-lh)',
          letterSpacing: '-0.02em',
          fontWeight: 700,
          color: 'var(--color-ink)',
          display: 'flex',
          alignItems: 'baseline',
          gap: 'var(--space-2)',
        }}
      >
        {value}
        {trend ? <TrendGlyph trend={trend} /> : null}
      </div>
      <p style={{ marginTop: 'var(--space-2)', fontSize: 'var(--text-body)', color: 'var(--color-muted)' }}>{label}</p>
      {footnote ? (
        <p
          style={{
            marginTop: 'var(--space-3)',
            fontFamily: 'var(--font-mono)',
            fontSize: 'var(--text-mono)',
            lineHeight: 'var(--text-mono-lh)',
            color: 'var(--color-faint)',
          }}
        >
          {footnote}
        </p>
      ) : null}
    </div>
  );
}

function TrendGlyph({ trend }: { trend: 'up' | 'down' | 'flat' }) {
  const rot = trend === 'up' ? '-45deg' : trend === 'down' ? '45deg' : '0deg';
  // Inline SVG matching the site's arrow convention (1.75 stroke, round caps),
  // rotated for up/down/flat — consistent with the CTA and diagram arrows.
  return (
    <span
      aria-hidden
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        transform: `rotate(${rot})`,
        color: 'var(--color-faint)',
      }}
    >
      <svg width="20" height="20" viewBox="0 0 16 16" fill="none">
        <path
          d="M3 8H13M13 8L8.5 3.5M13 8L8.5 12.5"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

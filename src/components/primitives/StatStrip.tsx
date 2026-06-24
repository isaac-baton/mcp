import { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import AnimatedNumber from './AnimatedNumber';
import { RevealGroup, RevealItem } from './RevealGroup';
import { REVEAL_VIEWPORT } from './motion';

export interface StatStripStat {
  /** Numeric target — counts up from 0 on view. */
  value: number;
  /** Appended to the figure, e.g. "%". */
  suffix?: string;
  /** Muted descriptor under the figure. */
  label: string;
  /** Mono provenance line, e.g. "operator time study, 2026". */
  cite: string;
}

export interface StatStripProps {
  stats: StatStripStat[];
  className?: string;
}

/**
 * The section-2 count-up row: a staggered set of columns, each a big
 * AnimatedNumber figure (ink, tabular-nums) + muted label + mono cite line.
 * Reuses MetricStat's type styling. Count-up and stagger collapse to static
 * under prefers-reduced-motion (handled inside AnimatedNumber / RevealGroup).
 */
export default function StatStrip({ stats, className }: StatStripProps) {
  const reduce = useReducedMotion();
  // D3 fix: gate the count-ups on the SAME in-view moment that fires the row's
  // reveal (shared REVEAL_VIEWPORT), then start them just AFTER the reveal
  // spring settles. Figures can no longer tally before the row visually lands —
  // "lands, then comes alive." A zero-size sentinel reports the landing via the
  // group's own viewport trigger so we don't run a second decoupled observer.
  const [landed, setLanded] = useState(false);
  const playedRef = useRef(false);

  return (
    <RevealGroup
      className={className}
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${stats.length}, minmax(0, 1fr))`,
        gap: 'var(--space-5)',
      }}
    >
      {/* Sentinel: fires onViewportEnter with the identical trigger window as the
          reveals, flipping `landed` so the controlled count-ups arm in sync. */}
      {!reduce && !landed && (
        <motion.span
          aria-hidden
          style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}
          viewport={REVEAL_VIEWPORT}
          onViewportEnter={() => {
            if (!playedRef.current) {
              playedRef.current = true;
              setLanded(true);
            }
          }}
        />
      )}
      {stats.map((s, i) => (
        <RevealItem key={s.label} y={14}>
          <div
            className="tnum"
            style={{
              fontSize: 'var(--text-h1)',
              lineHeight: 'var(--text-h1-lh)',
              letterSpacing: '-0.02em',
              fontWeight: 700,
              color: 'var(--color-ink)',
            }}
          >
            {/* Controlled play: armed only once the row has landed; the small
                per-item delay (reveal-settle 0.3s + 0.12s stagger) keeps the
                "tallying" cascade while guaranteeing it never pre-lands. */}
            <AnimatedNumber
              value={s.value}
              suffix={s.suffix}
              play={reduce ? undefined : landed}
              delay={0.3 + i * 0.12}
            />
          </div>
          <p style={{ marginTop: 'var(--space-2)', fontSize: 'var(--text-sm)', lineHeight: 'var(--text-sm-lh)', color: 'var(--color-muted)' }}>
            {s.label}
          </p>
          <p
            style={{
              marginTop: 'var(--space-2)',
              fontFamily: 'var(--font-mono)',
              fontSize: 'var(--text-mono)',
              lineHeight: 'var(--text-mono-lh)',
              color: 'var(--color-faint)',
            }}
          >
            {s.cite}
          </p>
        </RevealItem>
      ))}
    </RevealGroup>
  );
}

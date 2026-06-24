import { useRef, useLayoutEffect, useState, useEffect } from 'react';
import type { PersonaId } from '../../data/personas';

export type SegmentId = PersonaId | 'carrier';

export interface Segment {
  id: SegmentId;
  label: string;
  /** Future-state segment (e.g. carrier roadmap). Renders a badge and is
   *  treated as a disclosure (aria-expanded), not a selectable toggle. */
  roadmap?: boolean;
  badge?: string;
}

export interface SegmentedControlProps {
  segments: Segment[];
  /** The currently selected segment. When the roadmap card is open the parent
   *  should pass the roadmap segment id here so the indicator tracks it. */
  value: SegmentId;
  onChange: (id: SegmentId) => void;
  /** True when the roadmap disclosure is open (drives aria-expanded). */
  roadmapOpen?: boolean;
  /** id of the panel a roadmap segment controls (for aria-controls). */
  roadmapControls?: string;
  className?: string;
}

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    !!window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Persona switcher rendered as a toggle group (not an ARIA tablist): each
 * persona is a button with aria-pressed, so it needs no roving-tabindex /
 * arrow-key model and every button is a normal tab stop. The active segment's
 * text and the sliding indicator are Ryder red (reserved red role #4).
 *
 * The 'carrier' segment is a roadmap disclosure, not a persona toggle: it is a
 * normal, clickable button (never greyed out) that carries aria-expanded and
 * a "Coming" badge to signal future state, and reveals the roadmap card.
 */
export default function SegmentedControl({
  segments,
  value,
  onChange,
  roadmapOpen = false,
  roadmapControls,
  className = '',
}: SegmentedControlProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null);
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduce(mq.matches);
    const onChangeMq = (e: MediaQueryListEvent) => setReduce(e.matches);
    mq.addEventListener('change', onChangeMq);
    return () => mq.removeEventListener('change', onChangeMq);
  }, []);

  useLayoutEffect(() => {
    const active = btnRefs.current[value];
    const wrap = wrapRef.current;
    if (active && wrap) {
      const wrapBox = wrap.getBoundingClientRect();
      const box = active.getBoundingClientRect();
      setIndicator({ left: box.left - wrapBox.left, width: box.width });
    }
  }, [value, segments]);

  return (
    <div
      ref={wrapRef}
      role="group"
      aria-label="Choose a persona"
      className={`rds-segmented ${className}`}
      style={{
        position: 'relative',
        display: 'inline-flex',
        gap: 'var(--space-1)',
        padding: 'var(--space-1)',
        background: 'var(--color-surface-sunken)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-pill)',
      }}
    >
      {indicator ? (
        <span
          aria-hidden
          className="rds-segmented__indicator"
          style={{
            position: 'absolute',
            top: 'var(--space-1)',
            bottom: 'var(--space-1)',
            left: indicator.left,
            width: indicator.width,
            background: 'var(--color-surface)',
            borderRadius: 'var(--radius-pill)',
            boxShadow: 'var(--shadow-sm)',
            transition: prefersReducedMotion() || reduce
              ? 'none'
              : 'left 220ms var(--ease-out), width 220ms var(--ease-out)',
          }}
        />
      ) : null}

      {segments.map((seg) => {
        const isActive = seg.id === value;
        // Carrier (roadmap) is a disclosure, not a toggle.
        const ariaProps = seg.roadmap
          ? { 'aria-expanded': roadmapOpen, 'aria-controls': roadmapControls }
          : { 'aria-pressed': isActive };
        return (
          <button
            key={seg.id}
            ref={(el) => {
              btnRefs.current[seg.id] = el;
            }}
            type="button"
            onClick={() => onChange(seg.id)}
            className="rds-segmented__seg"
            {...ariaProps}
            style={{
              position: 'relative',
              zIndex: 1,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 'var(--space-2)',
              padding: '0.5rem 0.875rem',
              border: 'none',
              background: 'transparent',
              borderRadius: 'var(--radius-pill)',
              cursor: 'pointer',
              fontSize: 'var(--text-sm)',
              fontWeight: 600,
              color: isActive ? 'var(--color-accent)' : 'var(--color-muted)',
              whiteSpace: 'nowrap',
            }}
          >
            {seg.label}
            {seg.badge ? (
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.625rem',
                  fontWeight: 500,
                  color: 'var(--color-muted)',
                  border: '1px dashed var(--color-border-strong)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '0 0.25rem',
                }}
              >
                {seg.badge}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

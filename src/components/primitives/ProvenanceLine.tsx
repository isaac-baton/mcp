import { motion, useReducedMotion } from 'framer-motion';

export interface ProvenanceLineProps {
  source: string;
  timestamp?: string;
  /** Scope phrase, e.g. "scoped to your account". */
  scope?: string;
  confidence?: 'high' | 'medium' | 'low';
  /** 'cite' = beneath an answer; 'persistent' = always-on console chip. */
  variant?: 'cite' | 'persistent';
  /**
   * Play the signature trust-beat reveal on mount (check wipes in left-to-right,
   * then the line settles up). Mount this at the moment the answer settles — the
   * gesture is the same everywhere (hero, persona consoles, proof answers).
   * Reduced motion renders the final state instantly. Default true.
   */
  reveal?: boolean;
  className?: string;
}

const CONFIDENCE_DOT: Record<NonNullable<ProvenanceLineProps['confidence']>, string> = {
  high: 'var(--color-ok)',
  medium: 'var(--color-warn)',
  low: 'var(--color-faint)',
};

/**
 * The shared signature curve for the trust beat. One deliberate emphasis ease
 * (cubic-bezier(0.16, 1, 0.3, 1)) drives every part of the reveal so the gesture
 * reads as the same recognizable motion wherever a cite lands.
 */
const SIGNATURE_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * The trust primitive. A leading checkmark glyph in Ryder red (reserved red
 * role #1) precedes mono source + timestamp text. This is the answer-typing-
 * then-cite payoff; the checkmark is the only red motion on the page.
 *
 * The reveal is a deliberate signature gesture: the answer settles, THEN the
 * check wipes in left-to-right and the whole line settles up ~2px on one shared
 * curve. Owned here so every consumer gets the exact same beat.
 */
export default function ProvenanceLine({
  source,
  timestamp,
  scope,
  confidence,
  variant = 'cite',
  reveal = true,
  className = '',
  ...rest
}: ProvenanceLineProps) {
  const reducedMotion = useReducedMotion();
  // Persistent chips are always-on, not a per-answer payoff — never animate them.
  const animate = reveal && variant === 'cite' && !reducedMotion;

  const persistentText =
    variant === 'persistent'
      ? `${scope ?? 'Scoped to you'} · sourced from ${source}${timestamp ? ` · ${timestamp}` : ''}`
      : null;

  const citeText =
    variant === 'cite'
      ? `${scope ? `${scope} · ` : ''}sourced from ${source}${timestamp ? ` · ${timestamp}` : ''}`
      : null;

  return (
    <motion.div
      className={`rds-prov ${className}`}
      initial={animate ? { opacity: 0, y: 2 } : false}
      animate={animate ? { opacity: 1, y: 0 } : undefined}
      transition={
        animate
          ? { opacity: { duration: 0.34, ease: SIGNATURE_EASE }, y: { duration: 0.46, ease: SIGNATURE_EASE } }
          : undefined
      }
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 'var(--space-2)',
        fontFamily: 'var(--font-mono)',
        fontSize: 'var(--text-mono)',
        lineHeight: 'var(--text-mono-lh)',
        color: 'var(--color-faint)',
        willChange: animate ? 'transform, opacity' : undefined,
      }}
      {...rest}
    >
      <CheckGlyph animate={animate} />
      <span className="tnum">{persistentText ?? citeText}</span>
      {confidence ? (
        <span
          aria-label={`confidence: ${confidence}`}
          title={`confidence: ${confidence}`}
          style={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: CONFIDENCE_DOT[confidence],
            display: 'inline-block',
            flexShrink: 0,
          }}
        />
      ) : null}
    </motion.div>
  );
}

/**
 * Cite checkmark — the reserved red role #1 glyph. When the signature reveal is
 * active the glyph wipes in left-to-right (a clipped inset that opens toward the
 * right) and settles down 1px, leading the line settle so the check reads as
 * "drawing in" before the source text lands. The only red motion on the page.
 */
function CheckGlyph({ animate }: { animate: boolean }) {
  return (
    <motion.svg
      width="13"
      height="13"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden
      initial={animate ? { clipPath: 'inset(0 100% 0 0)', y: -1 } : false}
      animate={animate ? { clipPath: 'inset(0 0% 0 0)', y: 0 } : undefined}
      transition={
        animate
          ? { clipPath: { duration: 0.4, ease: SIGNATURE_EASE }, y: { duration: 0.4, ease: SIGNATURE_EASE } }
          : undefined
      }
      style={{
        flexShrink: 0,
        color: 'var(--color-accent)',
        willChange: animate ? 'clip-path, transform' : undefined,
      }}
    >
      <path
        d="M3.5 8.5L6.5 11.5L12.5 4.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </motion.svg>
  );
}

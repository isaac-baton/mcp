import { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Section,
  Container,
  Eyebrow,
  Reveal,
  RevealGroup,
  RevealItem,
  ConsoleCard,
  ProvenanceLine,
  AnimatedNumber,
  StatStrip,
  SPRING_SOFT,
  REVEAL_VIEWPORT,
  EASE_EMPH,
} from '../components/primitives';
import type { StatStripStat } from '../components/primitives';
import type { Persona } from '../data/personas';

/**
 * One persona, rendered as its own compact section. The page stacks three —
 * Customer (shipper) → Operator → Account Manager — as a deliberate CRESCENDO
 * into the dark Agents apex, not three identical consoles in a row.
 *
 * THE TRIO IS A BUILD, NOT A PLATEAU (iteration-2 fix):
 *   - The interactive ConsoleCard demo is now SCARCE. Only the Customer section
 *     (`proof="console"`) gets the live, clickable console — so the page's
 *     interactive beat stays rare and the hero + this one console own "the
 *     moment." Operator and Account Manager render a tighter, lower-chrome
 *     SETTLED cited answer (`proof="answer"`): one real grounded reply with its
 *     verbatim cite, no console frame, no preset chips, no typing. Quieter by
 *     design, so the eye keeps moving toward the apex.
 *   - The two columns ALTERNATE: the Operator (middle) flips to proof-left /
 *     header-right (`reverse`) so a reader re-engages instead of learning one
 *     fixed layout and scrolling past.
 *
 * Layout (>=900px): a two-column grid.
 *   header column — eyebrow (audience) + value headline + the one-line value,
 *           then a COMPACT outcome metric folded into a single tight row.
 *   proof column  — the interactive console (Customer) OR the settled cited
 *           answer (Operator, AM).
 * Below 900px the two columns stack (header/metric first, proof below).
 *
 * The Operator section carries the relocated 41 / 28 / 13 measured-day figures
 * as a slim single-row stat strip ABOVE the two columns. Cites are verbatim.
 *
 * No Before/After is rendered. All copy is data — read from the passed persona
 * object, never inlined.
 */

/**
 * The operator-only measured-day proof, relocated out of TheLayer: the
 * 41 / 28 / 13 figures live with the operator they describe. Resolved here keyed
 * on persona id so the Operator section carries it whether or not the caller
 * passes a statStrip — the explicit prop still wins. Cite is verbatim.
 */
const OPERATOR_STAT_STRIP: { label: string; stats: StatStripStat[] } = {
  label: 'A measured operator day',
  stats: [
    { value: 41, suffix: '%', label: 'of the day spent moving information that already exists', cite: 'operator time study, 2026' },
    { value: 28, suffix: '%', label: 'of the day in email', cite: 'operator time study, 2026' },
    { value: 13, suffix: '%', label: 'of the day in Teams', cite: 'operator time study, 2026' },
  ],
};

export interface PersonaSectionProps {
  /** The persona to render — header copy and console asks both come from here. */
  persona: Persona;
  /** Section anchor id (shipper section is "personas" so the hero CTA lands customer-first). */
  id?: string;
  /** Alternating background tone so stacked sections separate cleanly. */
  tone?: 'canvas' | 'surface' | 'surface-2';
  /** Eyebrow audience label, e.g. "For your customers". */
  eyebrow: string;
  /** One "who / value" line under the headline. */
  valueLine: string;
  /**
   * Optional measured-day proof strip (Operator: the relocated 41/28/13
   * figures). When present it renders as a slim row above the two columns.
   */
  statStrip?: { label: string; stats: StatStripStat[] };
  /** Optional trailing node rendered after the grid (e.g. carrier "Coming" teaser). */
  footer?: React.ReactNode;
  /**
   * The proof column's register. 'console' = the full interactive ConsoleCard
   * (RESERVED for the Customer section so the live beat stays scarce). 'answer'
   * = a lower-chrome settled cited answer (Operator + AM). Default 'answer'.
   */
  proof?: 'console' | 'answer';
  /**
   * Flip the two columns so the proof sits LEFT and the header RIGHT (>=900px).
   * Used on the middle (Operator) section so the trio alternates and the eye
   * re-engages. Default false. Below 900px both still stack header-first.
   */
  reverse?: boolean;
}

export default function PersonaSection({
  persona,
  id,
  tone = 'surface-2',
  eyebrow,
  valueLine,
  statStrip,
  footer,
  proof = 'answer',
  reverse = false,
}: PersonaSectionProps) {
  // Explicit prop wins; otherwise the Operator section self-supplies its
  // relocated 41/28/13 measured-day strip, keyed on persona id.
  const effectiveStatStrip = statStrip ?? (persona.id === 'operator' ? OPERATOR_STAT_STRIP : undefined);

  return (
    <Section id={id} tone={tone}>
      <Container>
        {/* Operator-only: slim measured-day row above the two columns. */}
        {effectiveStatStrip ? (
          <Reveal as="div" className="rds-persona-exhibit">
            <span className="rds-persona-exhibit-label">{effectiveStatStrip.label}</span>
            <StatStrip stats={effectiveStatStrip.stats} className="rds-persona-stats" />
          </Reveal>
        ) : null}

        {/* Two-column body: left = header + compact metric; right = console.
            The two columns reveal as a CHOREOGRAPHED PAIR — the left column
            cascades top-to-bottom (eyebrow → headline → line → metric) while
            the console slides in from the right just after, so the eye lands on
            the value first, then the proof settles beside it. Stacks below
            900px. Reduced motion → both render static (handled in primitives
            and the ConsolePane guard). */}
        <div
          className={`rds-persona-section-grid${reverse ? ' rds-persona-section-grid--reverse' : ''}`}
          style={{
            display: 'grid',
            alignItems: 'start',
            marginTop: effectiveStatStrip ? 'var(--space-section-lead)' : 0,
          }}
        >
          {/* Header column: eyebrow + headline + value + compact outcome line —
              a true cascade. Order is controlled by CSS (rds-persona-col-header)
              so `reverse` can place it right at >=900px without reordering DOM
              (DOM stays header-first for a sensible mobile + reading order). */}
          <RevealGroup
            as="div"
            stagger={0.07}
            className="rds-persona-col-header"
            style={{ display: 'flex', flexDirection: 'column' }}
          >
            <RevealItem as="div" y={14}>
              <Eyebrow>{eyebrow}</Eyebrow>
            </RevealItem>
            <RevealItem
              as="h2"
              y={24}
              blur
              style={{
                fontSize: 'var(--text-h2)',
                lineHeight: 'var(--text-h2-lh)',
                letterSpacing: '-0.02em',
                color: 'var(--color-ink)',
                fontWeight: 700,
                marginTop: 'var(--space-3)',
                maxWidth: '20ch',
              }}
            >
              {persona.headline}
            </RevealItem>
            <RevealItem
              as="p"
              y={14}
              style={{
                marginTop: 'var(--space-4)',
                maxWidth: 'var(--container-prose)',
                fontSize: 'var(--text-lead)',
                lineHeight: 'var(--text-lead-lh)',
                color: 'var(--color-body)',
              }}
            >
              {valueLine}
            </RevealItem>

            <RevealItem as="div" y={16} style={{ marginTop: 'var(--space-5)' }}>
              <OutcomeLine outcome={persona.outcome} />
            </RevealItem>
          </RevealGroup>

          {/* Proof column — the scarce interactive console (Customer) OR a
              lower-chrome settled cited answer (Operator, AM). Slides in toward
              the header as the coordinated counterpart to the cascade; the
              direction follows `reverse` so the pair always converges. */}
          <div className="rds-persona-col-proof">
            {proof === 'console' ? (
              <ConsolePane persona={persona} reverse={reverse} />
            ) : (
              <ProofAnswer persona={persona} reverse={reverse} />
            )}
          </div>
        </div>

        {footer ? <div style={{ marginTop: 'var(--space-section-gap)' }}>{footer}</div> : null}
      </Container>

      <style>{`
        .rds-persona-exhibit {
          display: flex;
          flex-wrap: wrap;
          align-items: baseline;
          gap: var(--space-2) var(--space-5);
          padding: var(--space-4) clamp(var(--space-4), 4vw, var(--space-5));
          background: var(--color-surface);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-sm);
        }
        .rds-persona-exhibit-label {
          font-family: var(--font-mono);
          font-size: var(--text-mono);
          line-height: var(--text-mono-lh);
          text-transform: uppercase;
          color: var(--color-faint);
          flex: 0 0 auto;
        }
        /* Slim single row: each stat is one flex item, figure + label inline,
           cite tucked under. Shrinks the big h1 figure so the row stays slim. */
        .rds-persona-stats {
          display: flex !important;
          flex-wrap: wrap;
          gap: var(--space-3) var(--space-6) !important;
          margin: 0 !important;
          flex: 1 1 auto;
        }
        .rds-persona-stats > * {
          flex: 0 1 auto;
          min-width: 0;
        }
        .rds-persona-stats .tnum {
          font-size: var(--text-h3) !important;
          line-height: 1.1 !important;
          display: inline;
        }
        /* Label sits right after the figure on the same line; cite drops below. */
        .rds-persona-stats .tnum + p {
          display: inline;
          margin-top: 0 !important;
          margin-left: var(--space-2);
          font-size: var(--text-sm) !important;
        }
        .rds-persona-stats .tnum + p + p {
          margin-top: var(--space-1, 4px) !important;
        }

        .rds-persona-section-grid {
          grid-template-columns: 1fr;
          gap: var(--space-6);
        }
        @media (min-width: 900px) {
          .rds-persona-section-grid {
            grid-template-columns: 1fr 1.05fr;
            gap: var(--space-8);
            align-items: center;
          }
          /* Reversed sections (Operator): proof LEFT, header RIGHT — alternate
             the rhythm without reordering the DOM (mobile + reading order stay
             header-first). The proof column also takes the slightly wider track. */
          .rds-persona-section-grid--reverse {
            grid-template-columns: 1.05fr 1fr;
          }
          .rds-persona-section-grid--reverse .rds-persona-col-header { order: 2; }
          .rds-persona-section-grid--reverse .rds-persona-col-proof { order: 1; }
        }
        @media (max-width: 640px) {
          .rds-persona-exhibit { flex-direction: column; align-items: flex-start; }
          .rds-persona-stats {
            flex-direction: column;
            gap: var(--space-3) !important;
          }
        }

        /* ---- Settled proof panel (Operator + AM) — lower chrome than the
           interactive console: a quoted, cited reply, not a framed instrument.
           A single hairline left rule + sunken question strip keep it quiet so
           the interactive Customer console stays the visual peak of the trio. */
        .rds-persona-proof {
          border-left: 2px solid var(--color-border-strong);
          padding-left: clamp(var(--space-4), 3vw, var(--space-5));
        }
        .rds-persona-proof-head {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: var(--space-3);
          flex-wrap: wrap;
        }
        .rds-persona-proof-q {
          font-family: var(--font-mono);
          font-size: var(--text-mono);
          line-height: var(--text-mono-lh);
          color: var(--color-muted);
          min-width: 0;
        }
        .rds-persona-proof-tag {
          font-family: var(--font-mono);
          font-size: var(--text-cap);
          color: var(--color-faint);
          background: var(--color-surface-sunken);
          border-radius: var(--radius-pill);
          padding: 0.1875rem 0.625rem;
          white-space: nowrap;
          flex-shrink: 0;
        }
        .rds-persona-proof-answer {
          margin: var(--space-4) 0 0 0;
          font-size: var(--text-lead);
          line-height: var(--text-lead-lh);
          letter-spacing: -0.006em;
          color: var(--color-body);
        }
      `}</style>
    </Section>
  );
}

/* ──────────────────────────────────────────────────────────────────────── */

/**
 * The interactive console (Customer only — the scarce live beat). Slides in
 * TOWARD the header (from the outer edge → 0) just after the cascade begins so
 * the two columns read as one choreographed pair. On reversed sections it sits
 * left, so it slides from the left (x:-24). Fires once on scroll-into-view,
 * transform + opacity only. Reduced motion → renders in place, no transform.
 */
function ConsolePane({ persona, reverse = false }: { persona: Persona; reverse?: boolean }) {
  const reduce = useReducedMotion();

  if (reduce) {
    return <ConsoleCard persona={persona} />;
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: reverse ? -24 : 24 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ ...REVEAL_VIEWPORT, amount: 0.2 }}
      transition={{ ...SPRING_SOFT, delay: 0.12 }}
    >
      <ConsoleCard persona={persona} />
    </motion.div>
  );
}

/**
 * The lower-chrome proof for the Operator + AM sections: ONE settled, grounded
 * answer with its verbatim provenance cite — no console frame, no preset chips,
 * no typing. This keeps the interactive ConsoleCard scarce (Customer only) so
 * the trio builds toward the dark Agents apex instead of echoing the same demo
 * three times.
 *
 * It reads as a quoted reply: the persona's first ask as a quiet mono question,
 * the grounded answer in body type (with the same **emphasis** weighting), then
 * the cite line — the trust beat — beneath. The cite slides in just after the
 * panel lands (rds-cite-reveal) so the proof still "settles" without a full
 * type-out. Slides toward the header like ConsolePane; reduced motion static.
 */
function ProofAnswer({ persona, reverse = false }: { persona: Persona; reverse?: boolean }) {
  const reduce = useReducedMotion();
  const ask = persona.asks[0];

  const inner = (
    <figure className="rds-persona-proof" style={{ margin: 0 }}>
      {/* Header strip: the quiet question + the Illustrative integrity tag. */}
      <div className="rds-persona-proof-head">
        <span className="rds-persona-proof-q" aria-hidden>
          {ask.question}
        </span>
        <span
          title="Simulated—not a live connection to Radius."
          aria-label="Illustrative: simulated, not a live connection to Radius."
          className="rds-persona-proof-tag"
        >
          Illustrative
        </span>
      </div>

      {/* The grounded answer — the one settled reply. Same emphasis weighting as
          the live console; full answer text, no typing. The visible question above
          carries aria-hidden, so restore the spoken pairing for AT users with a
          visually-hidden caption — the answer is otherwise read out of context. */}
      <figcaption className="rds-visually-hidden">In reply to: {ask.question}</figcaption>
      <blockquote className="rds-persona-proof-answer">
        <AnswerText text={ask.answer} emphasis={ask.emphasis} />
      </blockquote>

      {/* The trust beat — cite lands just after the panel settles. */}
      {ask.provenance ? (
        <div className={reduce ? '' : 'rds-cite-reveal'} style={{ marginTop: 'var(--space-4)' }}>
          <ProvenanceLine
            source={ask.provenance.source}
            timestamp={ask.provenance.timestamp}
            scope={ask.provenance.scope}
            confidence={ask.provenance.confidence}
          />
        </div>
      ) : null}
    </figure>
  );

  if (reduce) return inner;

  return (
    <motion.div
      initial={{ opacity: 0, x: reverse ? -24 : 24 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ ...REVEAL_VIEWPORT, amount: 0.2 }}
      transition={{ ...SPRING_SOFT, delay: 0.12 }}
    >
      {inner}
    </motion.div>
  );
}

/**
 * Renders answer text with **emphasis** index ranges in weight 600 ink — the
 * same treatment the hero/console use, so the settled ProofAnswer reads in one
 * register with the live demo.
 */
function AnswerText({ text, emphasis }: { text: string; emphasis?: [number, number][] }) {
  if (!emphasis || emphasis.length === 0) return <>{text}</>;
  const sorted = [...emphasis].sort((a, b) => a[0] - b[0]);
  const out: React.ReactNode[] = [];
  let cursor = 0;
  sorted.forEach(([start, end], i) => {
    if (start > cursor) out.push(<span key={`p${i}`}>{text.slice(cursor, start)}</span>);
    out.push(
      <strong key={`e${i}`} style={{ fontWeight: 600, color: 'var(--color-ink)' }}>
        {text.slice(start, end)}
      </strong>,
    );
    cursor = end;
  });
  if (cursor < text.length) out.push(<span key="tail">{text.slice(cursor)}</span>);
  return <>{out}</>;
}

/**
 * Compact outcome metric, folded into a single tight row instead of a bordered
 * card: a bold value + short label sharing one line, with the cite footnote as
 * one small mono line beneath. When the value ends in a clean trailing number
 * (e.g. "4 hrs → 90 sec") the figure counts up on scroll-into-view; phrase-only
 * values ("Hours → minutes") render statically. The cite is kept verbatim.
 *
 * On settle the figure gets a single, quiet accent-tint flash — a warm wash of
 * Ryder red behind the number that blooms in and fades, so the proof feels like
 * it "lands" without ever painting red on a control. Gated on in-view and fully
 * short-circuited under reduced motion (figure renders static, no flash, value
 * resolves instantly inside AnimatedNumber).
 */
function OutcomeLine({ outcome }: { outcome: Persona['outcome'] }) {
  const counted = parseCountUp(outcome.value);
  const reduce = useReducedMotion();
  // HIGH-6 fix: the count-up + accent flash were gated on AnimatedNumber's OWN
  // decoupled observer (threshold 0.4), independent of the RevealItem cascade
  // wrapping this — so the figure could tally before the row visually landed (or
  // vice-versa). Now a sentinel armed on the SHARED REVEAL_VIEWPORT flips
  // `landed` the same moment the reveal fires; the count-up (controlled `play`)
  // and the bloom both ride it, just after the spring settles. Figure + flash +
  // row land together. Reduced motion → no sentinel, value resolves instantly.
  const [landed, setLanded] = useState(false);
  const playedRef = useRef(false);
  const flash = landed && !reduce;

  return (
    <div style={{ position: 'relative' }}>
      {/* Zero-size sentinel: fires onViewportEnter with the identical trigger
          window as the reveals (no second decoupled observer). */}
      {!reduce && !landed ? (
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
      ) : null}
      <p
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'baseline',
          gap: 'var(--space-2) var(--space-3)',
          margin: 0,
        }}
      >
        <span
          className="tnum"
          style={{
            position: 'relative',
            fontSize: 'var(--text-h3)',
            lineHeight: 1.1,
            letterSpacing: '-0.02em',
            fontWeight: 700,
            color: 'var(--color-ink)',
          }}
        >
          {/* One-time accent-tint settle flash — a wash behind the figure, not a
              fill on a control. Blooms in just after the count-up begins, then
              fades. Transform/opacity only; absent under reduced motion. */}
          {flash ? (
            <motion.span
              aria-hidden
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: [0, 1, 0], scale: [0.7, 1.12, 1.12] }}
              transition={{ duration: 1.1, delay: 0.35, ease: EASE_EMPH, times: [0, 0.45, 1] }}
              style={{
                position: 'absolute',
                left: '-0.35em',
                right: '-0.35em',
                top: '-0.2em',
                bottom: '-0.2em',
                borderRadius: 'var(--radius-md, 12px)',
                background:
                  'radial-gradient(60% 70% at 30% 50%, var(--color-accent-tint), transparent 75%)',
                zIndex: -1,
                pointerEvents: 'none',
              }}
            />
          ) : null}
          {counted ? (
            <>
              {counted.prefix}
              {/* Controlled: armed only once the row has landed, then started
                  just after the reveal spring settles (~0.3s) — choreographed to
                  the reveal, not its own threshold. */}
              <AnimatedNumber
                value={counted.value}
                suffix={counted.suffix}
                play={reduce ? undefined : landed}
                delay={0.3}
              />
            </>
          ) : (
            outcome.value
          )}
        </span>
        <span
          style={{
            fontSize: 'var(--text-body)',
            lineHeight: 'var(--text-body-lh)',
            color: 'var(--color-muted)',
          }}
        >
          {outcome.label}
        </span>
      </p>
      {outcome.footnote ? (
        <p
          style={{
            marginTop: 'var(--space-2)',
            fontFamily: 'var(--font-mono)',
            fontSize: 'var(--text-mono)',
            lineHeight: 'var(--text-mono-lh)',
            color: 'var(--color-faint)',
          }}
        >
          {outcome.footnote}
        </p>
      ) : null}
    </div>
  );
}

/**
 * Split a value phrase that ENDS in a number + unit (e.g. "4 hrs → 90 sec")
 * into a static prefix, the numeric target, and a unit suffix so only the final
 * figure counts up. Returns null when there is no clean trailing number. The
 * displayed text is identical to the source string — no proof is altered.
 */
function parseCountUp(value: string): { prefix: string; value: number; suffix: string } | null {
  const m = value.match(/^(.*?)(\d+)(\D*)$/);
  if (!m) return null;
  const num = Number(m[2]);
  if (!Number.isFinite(num)) return null;
  return { prefix: m[1], value: num, suffix: m[3] };
}

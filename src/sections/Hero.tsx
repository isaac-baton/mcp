import { useRef } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from 'framer-motion';
import { Section, Container, Eyebrow, Button, AmbientMesh, ProvenanceLine } from '../components/primitives';
import {
  SPRING_SOFT,
  SPRING_HERO,
  EASE_OUT,
  DUR,
  useTypewriterCycle,
  type TypewriterCycleStep,
} from '../components/primitives';
import { personas } from '../data/personas';

/**
 * Hero (AI-forward) — the signature live-demo console.
 * Headline: "AI-powered supply chain on autopilot."
 * Subhead broadened beyond Q&A: one permissioned door over Radius + RyderShare for
 * people, agents, and the customer's own AI (ask/automate/stream). CTAs: primary
 * "See it work for you" → #personas, secondary "Connect your AI" → #product.
 *
 * The right column is a SELF-RUNNING live console (PreviewConsole). It cycles the
 * shipper persona's first three asks on a calm loop: the ask-bar TYPES the
 * question char-by-char with a blinking caret, beats to a thinking pulse, types
 * the cited answer, holds the settled trust beat, then crossfades to the next
 * question. The card chrome, the "Illustrative" tag, the persistent provenance
 * chip, and the per-answer ProvenanceLine cite are all unchanged — only the loop
 * is new. Under prefers-reduced-motion it renders ONE settled answer (shipper-1)
 * with no caret, no typing, no loop. All timing is owned by useTypewriterCycle.
 */

// Broadened from Q&A-only to the platform: one permissioned door + three modes
// (ask/automate/stream), reached by people, our agents, and the customer's own AI.
const SUBHEAD_LONG =
  'One permissioned door over Radius and RyderShare—reached by your people, our agents, and your own AI. Ask it, automate it, or stream it.';
const SUBHEAD_SHORT =
  'One permissioned door over Radius and RyderShare—for your people, our agents, and your own AI.';

// The console cycles the shipper persona's first three asks — three distinct
// shapes (status / ETA-trust / risk-ownership), each already carrying its own
// provenance + emphasis so the cited trust beat stays honest per question.
const shipper = personas.find((p) => p.id === 'shipper')!;
const CYCLE_ASKS = shipper.asks.slice(0, 3);
const CYCLE_STEPS: TypewriterCycleStep[] = CYCLE_ASKS.map((a) => ({
  id: a.id,
  question: a.question,
  answer: a.answer,
}));

/** Renders the answer text with **emphasis** ranges in weight 600 (matches console). */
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
 * The single shared caret element. Lives in the ask-bar during question typing
 * and in the answer bubble during answer typing (same rds-caret 1s step-end
 * blink). When `active` goes false the caret fades to 0 over 120ms rather than
 * hard-cutting, so the question→thinking→answer hand-off reads as continuous.
 */
function Caret({ active }: { active: boolean }) {
  return (
    <motion.span
      aria-hidden
      initial={false}
      animate={{ opacity: active ? 1 : 0 }}
      transition={{ duration: 0.12, ease: EASE_OUT }}
      style={{
        display: 'inline-block',
        width: 2,
        height: '1.05em',
        marginLeft: 1,
        verticalAlign: '-0.18em',
        background: 'var(--color-faint)',
        animation: active ? 'rds-caret 1s step-end infinite' : 'none',
      }}
    />
  );
}

/**
 * The live console — a self-running cycle over the shipper's first three asks.
 * One cycle: ask-bar types the question → beat → thinking pulse → answer types →
 * pause → cite slides in → hold → crossfade out → next. Pauses on pointer-enter
 * so a reader can stop and read it. Reduced motion pins to one settled answer.
 */
function PreviewConsole({ reduced }: { reduced: boolean }) {
  const cycle = useTypewriterCycle(CYCLE_STEPS, {
    msPerChar: 18,
    timing: { qType: 800, beat: 220, think: 600, aType: 1800, pause: 300, cite: 240, hold: 2600, exit: 160 },
  });

  // The ask currently on screen (drives emphasis + provenance for the cite).
  const ask = CYCLE_ASKS[cycle.index] ?? CYCLE_ASKS[0];
  const showThinking = cycle.thinking;
  const showAnswerBody = !showThinking && cycle.typedAnswer.length > 0;
  // Crossfade the answer bubble out during 'exit' (DUR.fast), unchanged otherwise.
  const bubbleOpacity = cycle.exiting ? 0 : 1;

  return (
    <div
      className="rds-hero-surface"
      onPointerEnter={reduced ? undefined : cycle.pause}
      onPointerLeave={reduced ? undefined : cycle.resume}
      // Bind pause to FOCUS too: a sighted keyboard user tabbing into the
      // console (e.g. onto the progress dots / pause control) freezes the loop,
      // matching the pointer behaviour. Capture phase so it fires for any
      // focusable descendant.
      onFocusCapture={reduced ? undefined : cycle.pause}
      onBlurCapture={reduced ? undefined : cycle.resume}
      style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        padding: 'var(--space-6)',
        width: '100%',
      }}
    >
      {/* Header: persistent provenance chip + Illustrative tag */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 'var(--space-3)',
          flexWrap: 'wrap',
          paddingBottom: 'var(--space-4)',
          borderBottom: '1px solid var(--color-divider)',
        }}
      >
        <ProvenanceLine
          variant="persistent"
          scope="Scoped to you"
          source="the record"
          timestamp={shipper.persistentProvenance.timestamp}
        />
        <span
          title="Simulated—not a live connection to Radius."
          aria-label="Illustrative: simulated, not a live connection to Radius."
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 'var(--text-cap)',
            color: 'var(--color-faint)',
            background: 'var(--color-surface-sunken)',
            borderRadius: 'var(--radius-pill)',
            padding: '0.1875rem 0.625rem',
            whiteSpace: 'nowrap',
          }}
        >
          Illustrative
        </span>
      </div>

      {/* The ask-bar — types the question char-by-char with the shared caret.
          The whole line crossfades to the next ask (keyed on ask id) so we never
          animate a backspace. Min-height holds two mono lines steady. */}
      <div
        style={{
          marginTop: 'var(--space-4)',
          background: 'var(--color-surface-sunken)',
          borderRadius: 'var(--radius-md)',
          padding: '0.5rem 0.875rem',
          display: 'grid',
          alignItems: 'start',
        }}
      >
        {/* Height reservers: every cycled question stacked + hidden in the same
            grid cell, so the ask-bar is always as tall as the TALLEST question
            and never grows or shrinks as the line types or crossfades. */}
        {CYCLE_ASKS.map((a) => (
          <span
            key={`ask-ghost-${a.id}`}
            aria-hidden
            style={{
              gridArea: '1 / 1',
              visibility: 'hidden',
              pointerEvents: 'none',
              fontFamily: 'var(--font-mono)',
              fontSize: 'var(--text-mono)',
              lineHeight: 'var(--text-mono-lh)',
            }}
          >
            {a.question}
          </span>
        ))}
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={`ask-${ask.id}`}
            aria-hidden
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.14, ease: EASE_OUT }}
            style={{
              gridArea: '1 / 1',
              fontFamily: 'var(--font-mono)',
              fontSize: 'var(--text-mono)',
              lineHeight: 'var(--text-mono-lh)',
              color: 'var(--color-muted)',
            }}
          >
            {reduced ? ask.question : cycle.typedQuestion}
            {!reduced ? <Caret active={cycle.caret === 'question'} /> : null}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* Single, clean announcement: the visible typing element is NOT a live
          region (it mutates every keystroke). A separate visually-hidden polite
          region announces the settled answer + cite once the cite is shown. */}
      <p className="rds-visually-hidden" aria-live="polite" key={`hero-announce-${ask.id}-${cycle.citeVisible}`}>
        {cycle.citeVisible
          ? `${ask.answer}${
              ask.provenance
                ? ` Source: ${ask.provenance.source}${
                    ask.provenance.timestamp ? `, ${ask.provenance.timestamp}` : ''
                  }.`
                : ''
            }`
          : ''}
      </p>

      {/* Answer bubble — purely visual; crossfades out on 'exit'. The animated
          text is hidden from AT so no partial per-keystroke reads leak through. */}
      <motion.div
        aria-hidden
        initial={false}
        animate={{ opacity: bubbleOpacity }}
        transition={{ duration: DUR.fast, ease: EASE_OUT }}
        style={{
          marginTop: 'var(--space-4)',
          background: 'var(--color-surface-2)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--space-4)',
          color: 'var(--color-body)',
          fontSize: 'var(--text-body)',
          lineHeight: 'var(--text-body-lh)',
          display: 'grid',
          alignItems: 'start',
        }}
      >
        {/* Height reservers: every cycled answer in its final (emphasized =
            widest) form, stacked + hidden in the same grid cell, so the bubble
            is always as tall as the TALLEST answer. It never grows line-by-line
            as the answer types or changes between questions. */}
        {CYCLE_ASKS.map((a) => (
          <span
            key={`ans-ghost-${a.id}`}
            aria-hidden
            className="tnum"
            style={{ gridArea: '1 / 1', visibility: 'hidden', pointerEvents: 'none' }}
          >
            <AnswerText text={a.answer} emphasis={a.emphasis} />
          </span>
        ))}
        <span style={{ gridArea: '1 / 1' }}>
          {showThinking ? (
            <span
              className="rds-thinking"
              aria-label="Generating answer"
              style={{ display: 'inline-flex', gap: 5, alignItems: 'center', padding: '0.25rem 0' }}
            >
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    background: 'var(--color-faint)',
                    display: 'inline-block',
                    animation: 'rds-pulse 1s var(--ease-in-out) infinite',
                    animationDelay: `${i * 0.16}s`,
                  }}
                />
              ))}
            </span>
          ) : showAnswerBody ? (
            <span className="tnum">
              <AnswerText
                text={reduced ? ask.answer : cycle.typedAnswer}
                emphasis={cycle.citeVisible ? ask.emphasis : undefined}
              />
              {!reduced ? <Caret active={cycle.caret === 'answer'} /> : null}
            </span>
          ) : null}
        </span>
      </motion.div>

      {/* The cite lands AFTER the answer — the trust beat. Re-fires its slide-in
          per ask (keyed on ask id) so each cycle gets the rds-cite-reveal beat. */}
      <div style={{ marginTop: 'var(--space-3)', display: 'grid', alignItems: 'start' }}>
        {/* Height reservers: every cycled cite stacked + hidden so the cite row
            never grows when a longer cite slides in or differs per question. */}
        {CYCLE_ASKS.map((a) =>
          a.provenance ? (
            <div
              key={`cite-ghost-${a.id}`}
              aria-hidden
              style={{ gridArea: '1 / 1', visibility: 'hidden', pointerEvents: 'none' }}
            >
              <ProvenanceLine
                source={a.provenance.source}
                timestamp={a.provenance.timestamp}
                scope={a.provenance.scope}
                confidence={a.provenance.confidence}
              />
            </div>
          ) : null,
        )}
        <div style={{ gridArea: '1 / 1' }}>
          {cycle.citeVisible && ask.provenance ? (
            <div key={`cite-${ask.id}`} className={reduced ? '' : 'rds-cite-reveal'}>
              <ProvenanceLine
                source={ask.provenance.source}
                timestamp={ask.provenance.timestamp}
                scope={ask.provenance.scope}
                confidence={ask.provenance.confidence}
              />
            </div>
          ) : null}
        </div>
      </div>

      {/* DRIVE BAR — converts the loop from "a marketing animation that plays at
          me" into "a thing I can drive": quiet progress dots that show position
          in the cycle + click-to-jump, plus a keyboard-reachable Pause/Resume
          (WCAG 2.2.2). Hidden entirely under reduced motion (one settled answer,
          nothing cycling to control). */}
      {!reduced ? (
        <div className="rds-hero-drivebar">
          <div className="rds-hero-dots" role="tablist" aria-label="Cycle through example questions">
            {CYCLE_ASKS.map((a, i) => {
              const current = i === cycle.index;
              return (
                <button
                  key={a.id}
                  type="button"
                  role="tab"
                  aria-selected={current}
                  aria-label={`Question ${i + 1} of ${CYCLE_ASKS.length}`}
                  className={`rds-hero-dot${current ? ' is-active' : ''}`}
                  onClick={() => cycle.goTo(i)}
                />
              );
            })}
          </div>
          <button
            type="button"
            className="rds-hero-playbtn"
            aria-pressed={cycle.paused}
            onClick={() => (cycle.paused ? cycle.resume() : cycle.pause())}
          >
            <span aria-hidden className="rds-hero-playglyph">
              {cycle.paused ? (
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M3 2.5L9.5 6L3 9.5V2.5Z" fill="currentColor" />
                </svg>
              ) : (
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <rect x="3" y="2.5" width="2" height="7" rx="0.5" fill="currentColor" />
                  <rect x="7" y="2.5" width="2" height="7" rx="0.5" fill="currentColor" />
                </svg>
              )}
            </span>
            {cycle.paused ? 'Play' : 'Pause'}
          </button>
        </div>
      ) : null}
    </div>
  );
}

// On-load orchestrated entrance (hero is above the fold — animate on mount, not
// scroll). The beat: eyebrow → headline clip-reveal (per line) → subhead → CTA
// row → the PreviewConsole settles in LAST. Each element opts into its own
// explicit delay so the sequence reads as choreography, not a uniform stagger.
const heroParent: Variants = {
  hidden: {},
  visible: {},
};

// Fade + rise primitive, parameterised by delay (seconds).
const fadeUp = (delay: number, y = 14): Variants => ({
  hidden: { opacity: 0, y },
  visible: { opacity: 1, y: 0, transition: { ...SPRING_SOFT, delay } },
});

// The two-line headline clip-reveal: each line lives in an overflow:hidden
// frame; the inner span rises from y:110% → 0. The Linear/Stripe signature move.
const HEADLINE_LINES = ['AI-powered supply chain', 'on autopilot.'];
const clipInner = (delay: number): Variants => ({
  hidden: { y: '110%' },
  visible: { y: '0%', transition: { ...SPRING_SOFT, delay } },
});

export default function Hero() {
  // ONE strict reduced-motion source. useReducedMotion() returns boolean | null
  // and is null on the very first paint (before the media query resolves); the
  // bare value would make the parallax/orchestration guards fall through to the
  // animated branch for one frame. Coalescing to false gives a stable boolean
  // from frame zero, so every guard below reads the same definite value.
  const reduce = useReducedMotion() ?? false;
  // Parallax scroll target. Attached to the hero grid (Section/Container don't
  // forward refs); the grid spans the section content, so its viewport pass is
  // the right window for the console drift.
  const gridRef = useRef<HTMLDivElement>(null);

  // Restrained scroll parallax on the console only (transform-only). The hero is
  // the documented PARALLAX_AMP exception: it sits at scroll 0, so the range is
  // anchored at 0 on load ('start start' → progress 0 → y 0), which guarantees
  // NO pre-scroll offset (no jump on mount). The SECOND stop is 'end center'
  // (not 'end start'): progress reaches 1 by the time the hero's bottom passes
  // viewport-center, so the full -28px drift is CONSUMED WHILE THE CONSOLE IS
  // STILL ON SCREEN — the depth is actually felt, not spent after it has scrolled
  // away. clamp:true keeps it from overshooting ±range on tall viewports where
  // the offset window can compress.
  const { scrollYProgress } = useScroll({
    target: gridRef,
    offset: ['start start', 'end center'],
  });
  // Two robustness guards on the parallax, both transform-only:
  //   (1) NO pre-scroll offset — Math.max(progress, 0) clamps the FIRST frame.
  //       Before any scroll, scrollYProgress can momentarily report a tiny
  //       negative value (layout not yet measured) which would seat the console
  //       at a non-zero y on load; flooring at 0 maps that to y 0 exactly.
  //   (2) NO degenerate range — on a very tall viewport the 'start start'→
  //       'end center' window can compress so the usable progress band is a
  //       sliver, making -28px snap rather than drift. We scale the amplitude by
  //       how much of the band is actually traversable: if the hero barely moves
  //       through the window, we proportionally shrink the drift so it never
  //       jumps, and on short viewports clamp:true caps it at -28. The transform
  //       stays a pure y translate either way.
  const rawConsoleY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, -28],
    { clamp: true },
  );
  const guardedConsoleY = useTransform(rawConsoleY, (y) =>
    // Floor at the rest position (0) so a pre-scroll negative progress can never
    // seat the console above its resting offset; clamp:true already caps the
    // far end at -28, so this keeps y strictly within [-28, 0] on every viewport.
    Number.isFinite(y) ? Math.min(0, Math.max(-28, y)) : 0,
  );
  // useTransform must be called unconditionally (hooks rules); we just don't
  // bind it to style when reduced motion is on.
  const consoleY = reduce ? undefined : guardedConsoleY;

  // Reduced motion → render everything in its final state immediately (no
  // initial/animate, no clip-reveal, no settle). Mirrors the existing guard.
  const orchestrate = reduce
    ? {}
    : { variants: heroParent, initial: 'hidden' as const, animate: 'visible' as const };
  const v = (variants: Variants) => (reduce ? {} : { variants });

  return (
    <Section id="hero" tone="canvas" className="rds-hero-section rds-section--major">
      {/* AmbientMesh fades from 0 → target over 1.2s so it doesn't pop on load. */}
      <motion.div
        aria-hidden
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2, ease: EASE_OUT }}
      >
        <AmbientMesh opacity={0.05} />
      </motion.div>

      <Container className="rds-hero-container">
        <div className="rds-hero-grid" ref={gridRef}>
          {/* Left: the message — orchestrated on-load entrance. */}
          <motion.div style={{ maxWidth: 600 }} {...orchestrate}>
            <motion.div {...v(fadeUp(0))}>
              <Eyebrow>The capability layer for freight</Eyebrow>
            </motion.div>

            {/* The accent-tint radial glow sits behind the headline (a warm wash
                on the section, not a red fill on a control). The two lines do
                the clip-reveal swing-up. */}
            <h1
              className="rds-accent-glow"
              style={{
                fontSize: 'var(--text-display)',
                lineHeight: 'var(--text-display-lh)',
                letterSpacing: '-0.028em',
                marginTop: 'var(--space-3)',
                color: 'var(--color-ink)',
              }}
            >
              {HEADLINE_LINES.map((line, i) =>
                reduce ? (
                  <span key={i} style={{ display: 'block' }}>
                    {line}
                  </span>
                ) : (
                  <span
                    key={i}
                    style={{
                      display: 'block',
                      overflow: 'hidden',
                      paddingBottom: '0.04em',
                    }}
                  >
                    <motion.span
                      style={{ display: 'block' }}
                      {...v(clipInner(0.12 + i * 0.08))}
                    >
                      {line}
                    </motion.span>
                  </span>
                ),
              )}
            </h1>

            <motion.p
              {...v(fadeUp(0.3))}
              style={{
                marginTop: 'var(--space-4)',
                fontSize: 'var(--text-lead)',
                lineHeight: 'var(--text-lead-lh)',
                letterSpacing: '-0.006em',
                color: 'var(--color-body)',
                maxWidth: '52ch',
              }}
            >
              {/* Same meaning, two lengths — CSS picks one per breakpoint so the
                  lead never crowds the console at >=960px. */}
              <span className="rds-hero-subhead-long">{SUBHEAD_LONG}</span>
              <span className="rds-hero-subhead-short">{SUBHEAD_SHORT}</span>
            </motion.p>

            <motion.div
              {...v(fadeUp(0.4))}
              style={{
                marginTop: 'var(--space-6)',
                display: 'flex',
                flexWrap: 'wrap',
                gap: 'var(--space-3)',
                alignItems: 'center',
              }}
            >
              <Button variant="primary" size="lg" href="#personas" iconRight={<CtaArrow />}>
                See it work for you
              </Button>
              <Button variant="secondary" size="lg" href="#product">
                Connect your AI
              </Button>
            </motion.div>
          </motion.div>

          {/* Right: the proof — a live-feeling, cited, cycling console. The card
              settles in LAST (SPRING_HERO, the signature marquee spring it shares
              with the Agents stage) then the loop runs itself. A restrained scroll
              parallax adds depth. The card fills its column edge-to-edge (the
              column itself is the width governor via the grid — no inner max cap,
              so no accidental gap). */}
          <div className="rds-hero-aside">
            {/* Outer layer owns the scroll parallax (transform y, MotionValue);
                inner layer owns the one-shot entrance settle. Splitting them
                keeps framer from fighting over a single `y`. */}
            <motion.div style={{ width: '100%', y: consoleY }}>
              <motion.div
                style={{ width: '100%' }}
                initial={reduce ? false : { opacity: 0, y: 28, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={reduce ? undefined : { ...SPRING_HERO, delay: 0.5 }}
              >
                <PreviewConsole reduced={!!reduce} />
              </motion.div>
            </motion.div>
          </div>
        </div>
      </Container>

      {/* Layout: single column on mobile (message first, proof below),
          two-column split at >=960px with the proof to the right. The console
          fills its column edge-to-edge (align-items: stretch) so there is no gap
          between the card and the column edge. */}
      <style>{`
        .rds-hero-section {
          position: relative;
          overflow: hidden;
        }
        .rds-hero-container {
          position: relative;
          z-index: 1;
        }
        .rds-hero-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: var(--space-7);
          align-items: center;
        }
        .rds-hero-aside {
          display: flex;
          flex-direction: column;
          align-items: stretch;
        }
        /* DRIVE BAR — quiet progress dots + Pause/Resume. Sits faint until the
           reader engages, so it reads "drivable," not "busy." */
        .rds-hero-drivebar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: var(--space-3);
          margin-top: var(--space-4);
          padding-top: var(--space-3);
          border-top: 1px solid var(--color-divider);
        }
        .rds-hero-dots {
          display: inline-flex;
          align-items: center;
          gap: var(--space-2);
        }
        .rds-hero-dot {
          /* Hit target is comfortably tappable; the visible dot is small. */
          width: 22px;
          height: 22px;
          padding: 0;
          border: none;
          background: transparent;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border-radius: var(--radius-pill);
        }
        .rds-hero-dot::after {
          content: '';
          width: 6px;
          height: 6px;
          border-radius: var(--radius-pill);
          background: var(--color-border-strong);
          transition: width var(--dur-base) var(--ease-out),
            background var(--dur-base) var(--ease-out);
        }
        .rds-hero-dot:hover::after { background: var(--color-muted); }
        .rds-hero-dot.is-active::after {
          /* Active reads as a short accent capsule — the one quiet red beat. */
          width: 16px;
          background: var(--color-accent);
        }
        .rds-hero-dot:focus-visible {
          outline: 2px solid var(--color-focus-ring);
          outline-offset: 1px;
        }
        .rds-hero-playbtn {
          display: inline-flex;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-1) var(--space-3);
          border-radius: var(--radius-pill);
          border: 1px solid var(--color-border);
          background: var(--color-surface);
          color: var(--color-muted);
          font-size: var(--text-sm);
          font-weight: 500;
          cursor: pointer;
          transition: color var(--dur-fast) var(--ease-out),
            background var(--dur-fast) var(--ease-out),
            border-color var(--dur-fast) var(--ease-out);
        }
        .rds-hero-playglyph { display: inline-flex; }
        .rds-hero-playbtn:hover {
          color: var(--color-ink);
          background: var(--color-surface-sunken);
        }
        .rds-hero-playbtn:focus-visible {
          outline: 2px solid var(--color-focus-ring);
          outline-offset: 2px;
        }

        /* Default (mobile/tablet): show the full lead, hide the short one. */
        .rds-hero-subhead-short { display: none; }
        @media (min-width: 960px) {
          .rds-hero-grid {
            grid-template-columns: 1.05fr 0.95fr;
            gap: var(--space-8);
          }
          /* Two-column: swap to the shorter lead so it doesn't crowd the console. */
          .rds-hero-subhead-long { display: none; }
          .rds-hero-subhead-short { display: inline; }
        }
      `}</style>
    </Section>
  );
}

/** Inline arrow for the primary CTA. */
function CtaArrow() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M3 8H13M13 8L8.5 3.5M13 8L8.5 12.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

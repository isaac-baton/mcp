import { useEffect, useRef, useState, useCallback } from 'react';
import type { ReactNode, CSSProperties } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { Persona, DemoExchange } from '../../data/personas';
import Chip from './Chip';
import Button from './Button';
import ProvenanceLine from './ProvenanceLine';
import { DUR, SPRING_SOFT } from './motion';

export interface ConsoleCardProps {
  persona: Persona;
  /** Always true in v1 — renders the "Illustrative" tag (product integrity). */
  illustrative?: boolean;
  className?: string;
}

type Phase = 'idle' | 'thinking' | 'typing' | 'paused' | 'cited';

const THINK_MS = 600;
const PAUSE_MS = 280;
const PER_CHAR_MS = 22;
const MAX_TYPE_MS = 2200;
const AFFORDANCE_DELAY_MS = 120;

/**
 * Shared provenance "settle" signature — the single cite-reveal hand reused
 * wherever a grounded answer pays off with its cite (the live ConsoleCard here,
 * and the quieter ProofAnswer panels in the persona sections). It's the soft
 * settle the eye already knows from the rest of the page: a short upward drift
 * into place on a calm spring, transform + opacity only (60fps-safe, no layout).
 *
 * The point is consistency — the ProofAnswer cites felt plain next to the live
 * console precisely because their cite just appeared; routing both through one
 * exported component gives the cite the same gentle "lands a beat after the
 * answer" feel everywhere without each caller re-deriving the curve.
 *
 * Reduced motion → renders in place, no transform, no spring.
 */
export function CiteSignature({
  children,
  reduceMotion,
  delay = 0,
  className,
  style,
}: {
  children: ReactNode;
  reduceMotion: boolean;
  /** Beat to wait after the answer lands before the cite drifts in. */
  delay?: number;
  className?: string;
  style?: CSSProperties;
}) {
  if (reduceMotion) {
    return (
      <div className={className} style={style}>
        {children}
      </div>
    );
  }
  return (
    <motion.div
      className={className}
      style={style}
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...SPRING_SOFT, delay }}
    >
      {children}
    </motion.div>
  );
}

/**
 * The centerpiece. Owns the answer-typing-then-cite state machine:
 * thinking pulse → per-char typing → deliberate pause → cite reveal →
 * download/gated affordance. Respects prefers-reduced-motion (instant state).
 * Resets to the first ask whenever the persona changes.
 *
 * The reset-on-persona-change is done by a render-time key (keyed on
 * `persona.id`) in this thin wrapper rather than an effect that re-sets state
 * in its body: changing persona remounts ConsoleCardInner with fresh initial
 * state, which is both correct and avoids the set-state-in-effect smell.
 */
export default function ConsoleCard(props: ConsoleCardProps) {
  return <ConsoleCardInner key={props.persona.id} {...props} />;
}

function ConsoleCardInner({ persona, illustrative = true, className = '' }: ConsoleCardProps) {
  const reduceMotion = useReducedMotion();
  const [activeId, setActiveId] = useState<string>(persona.asks[0].id);
  const [phase, setPhase] = useState<Phase>('cited');
  const [typed, setTyped] = useState<string>(persona.asks[0].answer);
  const [showAffordance, setShowAffordance] = useState(true);
  const timers = useRef<number[]>([]);

  const active: DemoExchange = persona.asks.find((a) => a.id === activeId) ?? persona.asks[0];

  // The one string a screen reader hears once the answer settles: the full
  // answer plus its provenance, read as a single clean announcement.
  const settledAnnouncement = active.provenance
    ? `${active.answer} Source: ${active.provenance.source}${
        active.provenance.timestamp ? `, ${active.provenance.timestamp}` : ''
      }.`
    : active.answer;

  const clearTimers = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  }, []);

  const runSequence = useCallback(
    (ex: DemoExchange) => {
      clearTimers();
      setShowAffordance(false);

      if (reduceMotion) {
        setTyped(ex.answer);
        setPhase('cited');
        setShowAffordance(true);
        return;
      }

      setTyped('');
      setPhase('thinking');

      const t1 = window.setTimeout(() => {
        setPhase('typing');
        const chars = ex.answer.length;
        const total = Math.min(chars * PER_CHAR_MS, MAX_TYPE_MS);
        const step = total / Math.max(chars, 1);
        let i = 0;
        const tick = () => {
          i += 1;
          setTyped(ex.answer.slice(0, i));
          if (i < chars) {
            const t = window.setTimeout(tick, step);
            timers.current.push(t);
          } else {
            // PAUSE then cite — the trust beat.
            const tPause = window.setTimeout(() => {
              setPhase('cited');
              const tAff = window.setTimeout(() => setShowAffordance(true), AFFORDANCE_DELAY_MS);
              timers.current.push(tAff);
            }, PAUSE_MS);
            timers.current.push(tPause);
          }
        };
        const t = window.setTimeout(tick, step);
        timers.current.push(t);
      }, THINK_MS);
      timers.current.push(t1);
    },
    [clearTimers, reduceMotion],
  );

  const selectAsk = useCallback(
    (ex: DemoExchange) => {
      if (ex.id === activeId && phase === 'cited') return;
      setActiveId(ex.id);
      runSequence(ex);
    },
    [activeId, phase, runSequence],
  );

  useEffect(() => () => clearTimers(), [clearTimers]);

  return (
    <div
      className={`rds-console rds-hero-surface ${className}`}
      style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        padding: 'var(--space-6)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-5)',
      }}
    >
      {/* Header: Illustrative tag + persistent provenance chip */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', alignItems: 'center', justifyContent: 'space-between' }}>
        <ProvenanceLine
          variant="persistent"
          source={persona.persistentProvenance.source}
          scope={persona.persistentProvenance.scope}
          timestamp={persona.persistentProvenance.timestamp}
        />
        {illustrative ? (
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
        ) : null}
      </div>

      <div style={{ height: 1, background: 'var(--color-divider)' }} />

      {/* Question presets — selecting one gives it a quiet spring scale pop
          (1 → 1.02 → 1) so the choice registers tactilely. Wrapped in a
          role="group" so screen readers hear what this run of toggle buttons
          is *for* before reading them one by one (otherwise it's a context-free
          list of pressed/unpressed buttons). */}
      <div
        role="group"
        aria-label="Example questions to ask Radius"
        style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}
      >
        {persona.asks.map((ex) => {
          const isActive = ex.id === activeId;
          return (
            <motion.div
              key={ex.id}
              // Re-key on select so the pop replays each time, even reselecting.
              animate={reduceMotion ? undefined : { scale: isActive ? [1, 1.02, 1] : 1 }}
              transition={{ duration: 0.34, ease: 'easeOut', times: [0, 0.4, 1] }}
              style={{ originX: 0, display: 'grid' }}
            >
              <Chip mono selected={isActive} onClick={() => selectAsk(ex)} className="rds-console-ask">
                {ex.question}
              </Chip>
            </motion.div>
          );
        })}
      </div>

      {/* Single, clean announcement: the visible typing element is NOT a live
          region (it mutates every keystroke); instead a separate visually-hidden
          polite region below announces the settled answer + cite exactly once
          when phase === 'cited'. This avoids relying on aria-busy support in
          older NVDA/JAWS. */}
      <p
        className="rds-visually-hidden"
        aria-live="polite"
        // key forces a fresh node per settled answer so the region re-announces
        // on each new ask rather than diffing the previous text.
        key={`announce-${activeId}-${phase}`}
      >
        {phase === 'cited' ? settledAnnouncement : ''}
      </p>

      {/* Answer bubble — purely visual; the animated text is hidden from AT
          while typing so no partial reads leak through. Switching the active
          ask crossfades the whole bubble (AnimatePresence keyed on activeId,
          ~140ms) so changing presets feels fluid, not jumpy. The crossfade
          fires ONLY on ask-switch, never per keystroke (the key is the ask id,
          not the typed text). The cite line keeps its rds-cite-reveal slide. */}
      <div
        style={{
          position: 'relative',
          background: 'var(--color-surface-2)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--space-5)',
          minHeight: 96,
          display: 'grid',
        }}
      >
        {/* Ghost reservers — same pattern the Hero console uses. Hidden copies
            of every ask's FINAL settled state (full answer + cite + affordance)
            stacked in this one grid cell so the bubble always reserves the
            tallest ask's height. The live cell grows/shrinks as the answer types
            and the cite/affordance land, but the cell itself never changes the
            container height, so clicking presets never reflows the row. Pure
            layout reservers: aria-hidden, visibility:hidden, no interaction. */}
        {persona.asks.map((ex) => (
          <div
            key={`ghost-${ex.id}`}
            aria-hidden
            style={{
              gridArea: '1 / 1',
              visibility: 'hidden',
              pointerEvents: 'none',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-4)',
            }}
          >
            <p
              className="tnum"
              style={{ fontSize: 'var(--text-body)', lineHeight: 'var(--text-body-lh)', color: 'var(--color-body)', margin: 0 }}
            >
              {ex.answer}
            </p>
            {ex.provenance ? (
              <ProvenanceLine
                variant="cite"
                source={ex.provenance.source}
                scope={ex.provenance.scope}
                timestamp={ex.provenance.timestamp}
                confidence={ex.provenance.confidence}
              />
            ) : null}
            {ex.downloadLabel ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                <Button variant="secondary" size="md">
                  {ex.downloadLabel}
                </Button>
              </div>
            ) : null}
            {ex.gatedAction ? (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-3)',
                  padding: 'var(--space-4)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                }}
              >
                <span style={{ fontSize: 'var(--text-sm)' }}>Staged for your confirmation—nothing executes.</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                  <Button variant="primary" size="md">
                    Confirm
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
        ))}

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeId}
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : DUR.fast - 0.02 }}
            style={{ gridArea: '1 / 1', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}
          >
            {phase === 'thinking' ? (
              <ThinkingDots />
            ) : (
              <p
                className="tnum"
                // Always hidden from AT: the visually-hidden live region above is
                // the single source of the announcement, so the visible (mutating)
                // text never double-reads or leaks partial keystrokes.
                aria-hidden
                style={{ fontSize: 'var(--text-body)', lineHeight: 'var(--text-body-lh)', color: 'var(--color-body)', margin: 0 }}
              >
                {typed}
                {phase === 'typing' ? <Caret /> : null}
              </p>
            )}

            {/* Cite line lands after typing completes — through the shared
                CiteSignature settle so the live console and the quieter
                ProofAnswer panels share one cite hand. */}
            {phase === 'cited' && active.provenance ? (
              <CiteSignature reduceMotion={!!reduceMotion}>
                <ProvenanceLine
                  variant="cite"
                  source={active.provenance.source}
                  scope={active.provenance.scope}
                  timestamp={active.provenance.timestamp}
                  confidence={active.provenance.confidence}
                />
              </CiteSignature>
            ) : null}

            {/* Download affordance */}
            {phase === 'cited' && showAffordance && active.downloadLabel ? (
              <DownloadAffordance label={active.downloadLabel} />
            ) : null}

            {/* Gated write action */}
            {phase === 'cited' && showAffordance && active.gatedAction ? <GatedAction /> : null}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function ThinkingDots() {
  return (
    <span className="rds-thinking" aria-label="thinking" style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          style={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: 'var(--color-faint)',
            animation: 'rds-pulse 1.2s var(--ease-in-out) infinite',
            animationDelay: `${i * 0.15}s`,
          }}
        />
      ))}
    </span>
  );
}

function Caret() {
  return (
    <span
      aria-hidden
      style={{
        display: 'inline-block',
        width: 2,
        height: '1em',
        marginLeft: 1,
        verticalAlign: '-0.15em',
        background: 'var(--color-faint)',
        animation: 'rds-caret 1s step-end infinite',
      }}
    />
  );
}

function DownloadAffordance({ label }: { label: string }) {
  const [toast, setToast] = useState(false);
  return (
    <div className="rds-cite-reveal" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
      <Button
        variant="secondary"
        size="md"
        onClick={() => {
          setToast(true);
          window.setTimeout(() => setToast(false), 2200);
        }}
      >
        {label}
      </Button>
      {toast ? (
        <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>Simulated download—nothing left your browser.</span>
      ) : null}
    </div>
  );
}

const GATE_WINDOW = 10;

function GatedAction() {
  const reduceMotion = useReducedMotion();
  const [state, setState] = useState<'staged' | 'confirmed'>('staged');
  const [count, setCount] = useState(GATE_WINDOW);

  useEffect(() => {
    if (state !== 'confirmed') return;
    if (count <= 0) return;
    const t = window.setTimeout(() => setCount((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [state, count]);

  return (
    <div
      className="rds-cite-reveal"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-3)',
        padding: 'var(--space-4)',
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-md)',
      }}
    >
      {/* Crossfade the staged↔confirmed line so the state shift reads as a
          transition, not a hard swap. Wrapped in a polite live region so the
          Staged → Confirmed (simulated) transition — the signature
          human-in-the-loop trust beat — is announced to screen readers. The
          live region is the stable wrapper (the inner span re-keys per state to
          drive the crossfade); the countdown ring stays aria-hidden so only
          this one status line speaks. */}
      <div role="status" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={state}
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : DUR.fast }}
            style={{ display: 'inline-block', fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}
          >
            {state === 'staged' ? 'Staged for your confirmation—nothing executes.' : 'Confirmed (simulated).'}
          </motion.span>
        </AnimatePresence>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
        <AnimatePresence mode="wait" initial={false}>
          {state === 'staged' ? (
            <motion.div
              key="confirm"
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : DUR.fast }}
            >
              <Button variant="primary" size="md" onClick={() => { setState('confirmed'); setCount(GATE_WINDOW); }}>
                Confirm
              </Button>
            </motion.div>
          ) : (
            <motion.div
              key="undo"
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : DUR.fast }}
              style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}
            >
              <Button
                variant="secondary"
                size="md"
                disabled={count <= 0}
                onClick={() => { setState('staged'); setCount(GATE_WINDOW); }}
              >
                Undo
              </Button>
              {/* Countdown as a thin SVG ring (stroke-dashoffset, transform-safe)
                  with the seconds reading at its center — replaces the bare
                  "· 10s" text. The ring drains as the window closes. */}
              {count > 0 ? <CountdownRing remaining={count} total={GATE_WINDOW} reduceMotion={!!reduceMotion} /> : null}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/** Thin circular timer. Stroke draws down via stroke-dashoffset (no layout),
    seconds read at center. Reduced motion drops the stroke transition. */
function CountdownRing({ remaining, total, reduceMotion }: { remaining: number; total: number; reduceMotion: boolean }) {
  const R = 9;
  const C = 2 * Math.PI * R;
  const frac = Math.max(0, Math.min(1, remaining / total));
  return (
    <span
      aria-label={`${remaining} seconds to undo`}
      style={{ position: 'relative', display: 'inline-flex', width: 24, height: 24, flexShrink: 0 }}
    >
      <svg width={24} height={24} viewBox="0 0 24 24" aria-hidden style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={12} cy={12} r={R} fill="none" stroke="var(--color-border)" strokeWidth={2} />
        <circle
          cx={12}
          cy={12}
          r={R}
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth={2}
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C * (1 - frac)}
          style={{ transition: reduceMotion ? 'none' : 'stroke-dashoffset 1s linear' }}
        />
      </svg>
      <span
        className="tnum"
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          display: 'grid',
          placeItems: 'center',
          fontSize: '0.625rem',
          fontFamily: 'var(--font-mono)',
          color: 'var(--color-muted)',
        }}
      >
        {remaining}
      </span>
    </span>
  );
}

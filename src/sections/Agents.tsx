import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Section,
  Container,
  Eyebrow,
  Badge,
  Reveal,
  Icon,
  SPRING_SOFT,
  SPRING_SNAP,
  SPRING_HERO,
  REVEAL_VIEWPORT,
  EASE_OUT,
} from '../components/primitives';
import type { IconName } from '../components/primitives';

/**
 * Autonomous Agents — §6, redesigned as a photo-backed "control room" stage.
 *
 * Instead of five low-contrast text cards, one agent is the protagonist at a
 * time, backed by a full-bleed Ryder warehouse photograph. A left rail (a real
 * ARIA tablist) selects the agent; the right stage swaps the photo, the one
 * value sentence, the trigger → RED checkpoint → action ribbon, and the
 * verbatim real-world analog cite.
 *
 * The human-in-the-loop checkpoint is no longer a folded footnote — it is the
 * loudest beat on every agent's story, the single red chip on an otherwise
 * neutral, photographic stage. Connectors are static solid arrows (no dashes,
 * no traveling dots). All five photos mount up front and cross-fade so the swap
 * is instant. Motion, the photo cross-fade, and the checkpoint tap all honor
 * prefers-reduced-motion.
 */

interface AgentBeat {
  /** Plain state label for the trigger chip (NOT a "Before" label). */
  trigger: string;
  /** Plain state label for the action chip (NOT an "After" label). */
  action: string;
  /** The human-in-the-loop checkpoint — the one red beat. */
  checkpoint: string;
  /** Optional tooltip on the action chip (kept honest soft/hard-write nuance). */
  actionNote?: string;
}

interface Agent {
  id: string;
  name: string;
  /** Distinct line-icon per agent. */
  icon: IconName;
  audience: string;
  /** Photo path served from /agents/. */
  photo: string;
  /** True intrinsic pixel dimensions of the source photo. */
  photoW: number;
  photoH: number;
  /** Optional object-position focal point (default center). Portrait photos
   *  whose subject sits low in frame override this so the crop keeps it. */
  objectPosition?: string;
  /** Per-agent alt text. */
  alt: string;
  /** The hero sentence on the photo. */
  value: string;
  /** Optional sub-line under the value (prior-framing stat, labeled). */
  valueSub?: string;
  beat: AgentBeat;
  /** Real-world analog(s) — required proof, kept verbatim. */
  analog: string;
}

const AGENTS: Agent[] = [
  {
    id: 'risk-radar',
    name: 'Risk Radar',
    icon: 'alert',
    audience: 'Customer + AM',
    photo: '/agents/ops-control-room.jpg',
    photoW: 1200,
    photoH: 800,
    alt: 'An operator watching a wall of live tracking dashboards',
    value: 'It catches the slip before the customer calls to ask.',
    beat: {
      trigger: 'ETA slips',
      checkpoint: 'A person signs',
      action: 'Heads-up sent',
    },
    analog: 'FourKites tracking agents · CHR in-transit agents',
  },
  {
    id: 'exception-resolver',
    name: 'Exception Resolver',
    icon: 'wrench',
    audience: 'Operator',
    photo: '/agents/ops-forklift.jpg',
    photoW: 1200,
    photoH: 799,
    alt: 'A forklift moving steel coils through a Ryder warehouse',
    value: 'It finds the root cause and ranks the fix by what it costs downstream.',
    beat: {
      trigger: 'Exception fires',
      checkpoint: 'Operator signs',
      action: 'Fix applied',
      actionNote: 'Soft writes preview; hard writes carry undo.',
    },
    analog: 'project44 Movement decision-intelligence agents',
  },
  {
    id: 'account-briefing',
    name: 'Account Briefing',
    icon: 'document',
    audience: 'AM',
    photo: '/agents/ops-aisle.jpg',
    photoW: 1200,
    photoH: 1599,
    // Portrait; vanishing point sits slightly above center — bias up a touch.
    objectPosition: '50% 42%',
    alt: 'A clean Ryder warehouse aisle receding to a vanishing point',
    value: 'It drafts the QBR and the recap, so the deck stops eating the week.',
    beat: {
      trigger: 'On schedule',
      checkpoint: 'The AM signs',
      action: 'QBR drafted',
    },
    analog: 'Harvey matter-monitoring agents',
  },
  {
    id: 'appointment-dwell',
    name: 'Appointment & Dwell',
    icon: 'calendar',
    audience: 'Operator + Customer',
    photo: '/agents/ops-dock.jpg',
    photoW: 1200,
    photoH: 1800,
    // 2:3 portrait; the red forklift, docks, and dock numbers sit in the lower
    // third — bias the crop down so the on-brand red accent stays in frame.
    objectPosition: '50% 78%',
    alt: 'Loading docks with a red forklift parked outside a Ryder facility',
    value: 'It proposes the reschedule and logs clean dwell—the lever and the billing in one move.',
    beat: {
      trigger: 'Dwell trends high',
      checkpoint: 'Staged for sign-off',
      action: 'Reschedule sent',
    },
    analog: 'CHR appointment agent · DHL + HappyRobot carrier comms',
  },
  {
    id: 'operator-comms',
    name: 'Operator Comms',
    icon: 'mail',
    audience: 'Operator',
    photo: '/agents/ops-team.jpg',
    photoW: 1200,
    photoH: 800,
    alt: 'Two warehouse workers walking an aisle, carrying a box',
    value: 'It grounds a reply in live status and pre-stages the action—for the day that disappears into email.',
    valueSub: '~28% of the operator day goes to email.',
    beat: {
      trigger: 'Email lands',
      checkpoint: 'A person signs',
      action: 'Reply staged',
    },
    analog: "Microsoft's MCP-connected Sales Development Agent",
  },
];

/* Each on-photo content line rises + fades in on the shared entrance spring.
 * The stage's parent owns the stagger so these ripple in sequence. */
const CONTENT_ITEM = {
  hidden: { opacity: 0, y: 10 },
  shown: { opacity: 1, y: 0, transition: SPRING_SOFT },
} as const;

/* --------------------------------------------------------------------------
 * The selector rail (left): a real ARIA tablist with roving tabindex.
 * ------------------------------------------------------------------------ */
function AgentRail({
  agents,
  activeIndex,
  baseId,
  onSelect,
  reduce,
}: {
  agents: Agent[];
  activeIndex: number;
  baseId: string;
  onSelect: (index: number) => void;
  reduce: boolean;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const railRef = useRef<HTMLDivElement>(null);
  // Skip the first run so nothing scrolls on initial mount — the agents section
  // sits below the fold, and any scroll on load yanks the whole page down.
  const mounted = useRef(false);

  // Keep the active rail item in view when the index changes — but ONLY by
  // scrolling the rail's own horizontal overflow (the mobile strip), never the
  // window. element.scrollIntoView() bubbles to every scrollable ancestor incl.
  // the document, which was pulling the whole page down to this section on load.
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    const rail = railRef.current;
    const btn = refs.current[activeIndex];
    if (!rail || !btn) return;
    const rb = rail.getBoundingClientRect();
    const bb = btn.getBoundingClientRect();
    const pad = 16;
    // Horizontal-only adjustment of the rail container; the window never moves.
    if (bb.left < rb.left) {
      rail.scrollBy({ left: bb.left - rb.left - pad, behavior: reduce ? 'auto' : 'smooth' });
    } else if (bb.right > rb.right) {
      rail.scrollBy({ left: bb.right - rb.right + pad, behavior: reduce ? 'auto' : 'smooth' });
    }
  }, [activeIndex, reduce]);

  const move = useCallback(
    (next: number) => {
      const clamped = (next + agents.length) % agents.length;
      onSelect(clamped);
      // preventScroll: focusing an off-screen tab must not scroll the page.
      refs.current[clamped]?.focus({ preventScroll: true });
    },
    [agents.length, onSelect],
  );

  const onKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowRight':
        e.preventDefault();
        move(activeIndex + 1);
        break;
      case 'ArrowUp':
      case 'ArrowLeft':
        e.preventDefault();
        move(activeIndex - 1);
        break;
      case 'Home':
        e.preventDefault();
        move(0);
        break;
      case 'End':
        e.preventDefault();
        move(agents.length - 1);
        break;
    }
  };

  return (
    <div
      ref={railRef}
      role="tablist"
      aria-label="Autonomous agents"
      aria-orientation="vertical"
      className="rds-agent-rail"
      onKeyDown={onKeyDown}
    >
      {agents.map((agent, i) => {
        const selected = i === activeIndex;
        return (
          <motion.button
            key={agent.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            id={`${baseId}-tab-${agent.id}`}
            role="tab"
            type="button"
            aria-selected={selected}
            aria-controls={`${baseId}-panel`}
            tabIndex={selected ? 0 : -1}
            className={`rds-agent-rail-item${selected ? ' is-active' : ''}`}
            onClick={() => onSelect(i)}
            whileTap={reduce ? undefined : { scale: 0.985 }}
            transition={SPRING_SNAP}
          >
            {/* The red active indicator. Under motion it SLIDES between items via
                shared layout; under reduced motion each item paints a static
                border so nothing animates. */}
            {selected ? (
              reduce ? (
                <span aria-hidden className="rds-agent-rail-indicator is-static" />
              ) : (
                <motion.span
                  aria-hidden
                  layoutId={`${baseId}-rail-indicator`}
                  className="rds-agent-rail-indicator"
                  transition={SPRING_SNAP}
                />
              )
            ) : null}
            <span aria-hidden className="rds-agent-rail-icon">
              <Icon name={agent.icon} size={18} />
            </span>
            <span className="rds-agent-rail-text">
              <span className="rds-agent-rail-name">{agent.name}</span>
              <span className="rds-agent-rail-audience">{agent.audience}</span>
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * The beat ribbon over the photo: [trigger] → RED [checkpoint] → [action].
 * Static solid arrows. The middle chip is the only red and visually dominates.
 * ------------------------------------------------------------------------ */
function BeatChip({
  children,
  variant,
}: {
  children: React.ReactNode;
  variant: 'glass' | 'checkpoint';
}) {
  return (
    <span className={`rds-beat-chip rds-beat-chip--${variant}`}>
      {variant === 'checkpoint' ? (
        <Icon name="shieldCheck" size={14} style={{ flexShrink: 0 }} />
      ) : null}
      {children}
    </span>
  );
}

function BeatArrow() {
  return (
    <span aria-hidden className="rds-beat-arrow">
      <Icon name="arrow" size={14} />
    </span>
  );
}

/* --------------------------------------------------------------------------
 * The stage (right): all photos layered, only the active one visible; over it
 * a bottom scrim carries the kicker, value, beat ribbon, and analog cite.
 * ------------------------------------------------------------------------ */
function AgentStage({
  agents,
  activeIndex,
  baseId,
  reduce,
}: {
  agents: Agent[];
  activeIndex: number;
  baseId: string;
  reduce: boolean;
}) {
  const active = agents[activeIndex];

  return (
    <div
      id={`${baseId}-panel`}
      role="tabpanel"
      // The ARIA tabs pattern requires a panel with no focusable descendants to
      // be focusable itself, so keyboard users reach the on-photo value, the
      // beat ribbon, the actionNote caption, and the analog cite via Tab.
      tabIndex={0}
      aria-labelledby={`${baseId}-tab-${active.id}`}
      className="rds-agent-stage"
    >
      {/* ENTRANCE GRAVITAS — the full-bleed photo settles once from 1.04→1.0 as
          the dark stage arrives, so it lands "with weight." A separate, one-shot
          beat from the per-swap ken-burns drift on the active photo. It rides the
          shared SPRING_HERO (the same marquee hand as the shell entrance above),
          so the apex resolves on ONE curve rather than a separate ease-out tween.
          SPRING_HERO is ~critically damped, so scale settles toward 1.0 from
          above with no overshoot below it — the photo edges never reveal a gap.
          Transform only, in-view gated once; reduced motion renders it static. */}
      <motion.div
        className="rds-agent-photolayer"
        initial={reduce ? false : { scale: 1.04 }}
        whileInView={reduce ? undefined : { scale: 1 }}
        viewport={REVEAL_VIEWPORT}
        transition={SPRING_HERO}
      >
      {/* Layered photos — all mounted, inactive ones faded out for instant swap.
          The active photo is the protagonist: eager + high priority so the stage
          never paints blank on scroll-in or auto-advance. */}
      {agents.map((agent, i) => {
        const isActive = i === activeIndex;
        return (
          <img
            // Re-key the active photo (id + index) so the ken-burns animation
            // restarts on every swap — a fresh 1.02 drift per agent.
            key={isActive && !reduce ? `${agent.id}-${activeIndex}` : agent.id}
            src={agent.photo}
            alt={isActive ? agent.alt : ''}
            aria-hidden={!isActive}
            width={agent.photoW}
            height={agent.photoH}
            loading={isActive ? 'eager' : 'lazy'}
            fetchPriority={isActive ? 'high' : 'auto'}
            decoding="async"
            className={`rds-agent-photo${isActive && !reduce ? ' rds-kenburns' : ''}`}
            style={{
              opacity: isActive ? 1 : 0,
              objectPosition: agent.objectPosition ?? '50% 50%',
              transition: reduce ? 'none' : `opacity var(--dur-base) var(--ease-out)`,
            }}
          />
        );
      })}
      </motion.div>

      {/* Top vignette — gives the kicker contrast on bright frames. */}
      <div aria-hidden className="rds-agent-vignette" />
      {/* Bottom scrim for legibility */}
      <div aria-hidden className="rds-agent-scrim" />
      {/* Framed inset ring — a hairline border inside the stage. */}
      <div aria-hidden className="rds-agent-frame" />

      {/* On-photo content — re-keyed per agent. The story ASSEMBLES: the parent
          owns a fast stagger so kicker → value → ribbon → analog ripple in on
          the shared SPRING_SOFT rather than appearing whole. Reduced motion
          collapses to an instant, static swap. */}
      <div className="rds-agent-stage-content">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active.id}
            initial={reduce ? false : 'hidden'}
            animate={reduce ? undefined : 'shown'}
            exit={reduce ? { opacity: 1 } : { opacity: 0, y: -4, transition: { duration: 0.14 } }}
            variants={
              reduce
                ? undefined
                : { hidden: {}, shown: { transition: { staggerChildren: 0.04, delayChildren: 0.02 } } }
            }
          >
            <motion.span className="rds-agent-kicker" variants={CONTENT_ITEM}>
              {active.name} · {active.audience}
            </motion.span>

            <motion.p className="rds-agent-value" variants={CONTENT_ITEM}>
              {active.value}
            </motion.p>
            {active.valueSub ? (
              <motion.p className="rds-agent-value-sub" variants={CONTENT_ITEM}>
                {active.valueSub}
              </motion.p>
            ) : null}

            {/* The beat ribbon — trigger → RED checkpoint → action */}
            <motion.div
              className="rds-beat-ribbon"
              role="group"
              aria-label="How the agent completes the workflow"
              variants={CONTENT_ITEM}
            >
              <BeatChip variant="glass">{active.beat.trigger}</BeatChip>
              <BeatArrow />
              {/* THE RED CHECKPOINT — the payoff beat. When an agent becomes
                  active it gets a one-shot quiet entrance (scale 1→1.04→1 on
                  EASE_OUT, ~340ms) so the eye lands on the human-in-the-loop
                  moment as the stage settles. Red stays in its risk-flag role. */}
              <motion.span
                key={`${active.id}-check`}
                initial={false}
                animate={reduce ? {} : { scale: [1, 1.04, 1] }}
                transition={{ duration: 0.34, ease: EASE_OUT, delay: reduce ? 0 : 0.14 }}
                style={{ display: 'inline-flex' }}
              >
                <BeatChip variant="checkpoint">{active.beat.checkpoint}</BeatChip>
              </motion.span>
              <BeatArrow />
              <BeatChip variant="glass">{active.beat.action}</BeatChip>
            </motion.div>

            {/* The soft/hard-write nuance was previously a title-only tooltip
                (invisible to keyboard + touch). Surface it as a visible caption
                tied to the ribbon so the human-in-the-loop distinction is never
                hidden. */}
            {active.beat.actionNote ? (
              <motion.span className="rds-agent-actionnote" variants={CONTENT_ITEM}>
                {active.beat.actionNote}
              </motion.span>
            ) : null}

            <motion.span className="rds-agent-analog" variants={CONTENT_ITEM}>
              Analog · {active.analog}
            </motion.span>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function Agents() {
  const reduce = useReducedMotion() ?? false;
  const baseId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [activeIndex, setActiveIndex] = useState(0);

  // The climax PERFORMS itself: the stage auto-advances ONCE through the agents
  // the first time it scrolls into view (in-view gated, NEVER under reduced
  // motion) so a prospect sees it in motion without hunting for a control. A
  // visible Pause is always present and pointer/focus pause it (WCAG 2.2.2 needs
  // a way to STOP motion that auto-starts and runs >5s — not that it start
  // paused). After one full pass it stops; the user can re-arm with the control.
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  // Tracks whether the LAST index change was interval-driven (auto-advance) vs a
  // manual rail selection. The polite live region only carries auto-advance
  // changes — on manual select the focused tab already announces, so a second
  // read would be redundant noise.
  const [autoDriven, setAutoDriven] = useState(false);
  const startedOnceRef = useRef(false);

  const select = useCallback((i: number) => {
    setAutoDriven(false);
    setActiveIndex(i);
  }, []);

  // First scroll-into-view → kick off exactly one auto pass.
  const onStageInView = useCallback(() => {
    if (reduce || startedOnceRef.current) return;
    startedOnceRef.current = true;
    setPlaying(true);
  }, [reduce]);

  useEffect(() => {
    if (reduce || !playing || paused) return;
    const t = window.setInterval(() => {
      setActiveIndex((i) => {
        const next = i + 1;
        // One full pass: when we'd wrap back to 0, stop instead of looping.
        if (next >= AGENTS.length) {
          setPlaying(false);
          return i;
        }
        setAutoDriven(true);
        return next;
      });
    }, 5000);
    return () => window.clearInterval(t);
  }, [reduce, playing, paused]);

  return (
    <Section id="agents" tone="canvas" className="rds-agents-stage rds-section--major">
      <Container>
        {/* THE LIGHTS DIM, THEN THE PROTAGONIST APPEARS.
            The section background steps to near-ink (.rds-agents-stage) so the
            page reads light → DARK (this apex) → light. The intro copy sits on
            the dark bg with locally-inverted text tokens, set up BEFORE the
            photographic stage settles below — the dim is the climax cue. */}
        <Reveal>
          <Eyebrow>Autonomous Agents</Eyebrow>
        </Reveal>
        <Reveal y={20} delay={0.04} blur>
          <h2
            style={{
              fontSize: 'var(--text-h1)',
              lineHeight: 'var(--text-h1-lh)',
              letterSpacing: '-0.022em',
              marginTop: 'var(--space-3)',
              maxWidth: 'var(--container-prose)',
              color: 'var(--color-ink)',
            }}
          >
            Agents that finish the job—and still ask first.
          </h2>
        </Reveal>
        <Reveal y={12} delay={0.09}>
          <p
            style={{
              marginTop: 'var(--space-4)',
              maxWidth: 'var(--container-prose)',
              fontSize: 'var(--text-lead)',
              lineHeight: 'var(--text-lead-lh)',
              letterSpacing: '-0.006em',
              color: 'var(--color-body)',
            }}
          >
            These run on the same permissioned door as everything else. They watch, draft, and
            stage the next action on their own. Anything that leaves the building waits for a
            person to sign.
          </p>
        </Reveal>

        {/* THE STAGE — the apex, arrived-at. The dim is staged: the intro copy
            (above) settles on the dark chapter FIRST, then after a deliberate
            hold the photographic shell rises in. It shares SPRING_HERO with the
            hero console (one marquee hand) but travels FARTHER (y 40→0) and
            holds longer (delay 0.22) so it ANNOUNCES rather than merely appears —
            bigger than the hero, not a second hero. In-view gated, once; the
            same in-view moment also kicks the one auto-advance pass. Reduced
            motion renders it settled with no transform and never auto-advances. */}
        {reduce ? (
          <div
            className="rds-agent-shell rds-hero-surface"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocusCapture={() => setPaused(true)}
            onBlurCapture={() => setPaused(false)}
          >
            <AgentRail
              agents={AGENTS}
              activeIndex={activeIndex}
              baseId={baseId}
              onSelect={select}
              reduce={reduce}
            />
            <AgentStage
              agents={AGENTS}
              activeIndex={activeIndex}
              baseId={baseId}
              reduce={reduce}
            />
          </div>
        ) : (
          <motion.div
            className="rds-agent-shell rds-hero-surface"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocusCapture={() => setPaused(true)}
            onBlurCapture={() => setPaused(false)}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={REVEAL_VIEWPORT}
            transition={{ ...SPRING_HERO, delay: 0.22 }}
            onViewportEnter={onStageInView}
          >
            <AgentRail
              agents={AGENTS}
              activeIndex={activeIndex}
              baseId={baseId}
              onSelect={select}
              reduce={reduce}
            />
            <AgentStage
              agents={AGENTS}
              activeIndex={activeIndex}
              baseId={baseId}
              reduce={reduce}
            />
          </motion.div>
        )}

        {/* Auto-advance control + SR announcement. Hidden entirely under reduced
            motion (rotation can never run there). The stage auto-starts one pass
            on scroll-in; this control pauses it, or re-runs a fresh pass once it
            has stopped. Pressing it does not move focus into the rail, so the
            polite live region carries auto-advance changes for AT users. */}
        {!reduce ? (
          <Reveal delay={0.13}>
            <div className="rds-agent-controls">
              <button
                type="button"
                className="rds-agent-playbtn"
                aria-pressed={playing}
                onClick={() => {
                  if (playing) {
                    setPlaying(false);
                  } else {
                    // Re-run a fresh pass: if we're sitting on the last agent,
                    // restart from the first so the replay is a full cycle.
                    if (activeIndex >= AGENTS.length - 1) setActiveIndex(0);
                    setPlaying(true);
                  }
                }}
              >
                <Icon name={playing ? 'pause' : 'play'} size={14} />
                {playing ? 'Pause auto-advance' : 'Replay auto-advance'}
              </button>
            </div>
          </Reveal>
        ) : null}
        {/* Only auto-advance changes are announced here — on manual rail select
            the focused tab announces itself, so a second read would be noise. */}
        <p className="rds-visually-hidden" aria-live="polite">
          {autoDriven
            ? `${AGENTS[activeIndex].name}, ${AGENTS[activeIndex].audience}. ${AGENTS[activeIndex].value}`
            : ''}
        </p>

        {/* Human-in-the-loop liability framing — accent only on the flag. On the
            dark chapter it reads as a quiet raised note (translucent ink panel)
            so the risk badge + copy clear contrast without breaking the dim. */}
        <Reveal delay={0.14}>
          <aside role="note" className="rds-agent-liability">
            <span style={{ flexShrink: 0 }}>
              <Badge tone="risk" icon>
                Liability
              </Badge>
            </span>
            <p style={{ fontSize: 'var(--text-sm)', lineHeight: 'var(--text-sm-lh)', color: 'var(--color-body)' }}>
              Nothing external auto-sends, and an estimate is always labeled an estimate.
            </p>
          </aside>
        </Reveal>
      </Container>

      <style>{`
        /* TONAL RUNWAY — force the dark chapter background. The Section primitive
           sets background inline (per its tone prop), which beats the class
           rule in .rds-agents-stage; this scoped !important is the one place we
           override it so the apex paints near-ink edge-to-edge while the local
           text-token inversion (which cascades freely as custom properties) is
           inherited by every child. Photo gradients stay as-is. */
        #agents.rds-agents-stage {
          background: #0c0b0a !important;
          position: relative;
          /* The section also needs a stacking context so the approach ramp
             (::before, z-index:0) sits above the prior section but below the
             content (Container is z-indexed by Section). */
          isolation: isolate;
        }
        /* THE LIGHTS DIM — a dark approach ramp that BLEEDS UP into the tail of
           the preceding (light) section, so the page visibly darkens INTO the
           apex instead of hard-cutting at its edge. A pure static gradient (no
           animation), so it is reduced-motion-safe by construction; pointer-
           events:none and aria-hidden-by-nature (decorative pseudo). */
        #agents.rds-agents-stage::before {
          content: '';
          position: absolute;
          left: 0;
          right: 0;
          top: 0;
          height: clamp(80px, 14vh, 180px);
          transform: translateY(-100%);
          background: linear-gradient(to bottom, rgba(12, 11, 10, 0) 0%, rgba(12, 11, 10, 0.55) 55%, #0c0b0a 100%);
          pointer-events: none;
          z-index: 0;
        }

        /* The one-shot entrance photo layer — full-bleed so the absolute photos
           fill it; it carries the 1.04→1.0 settle transform on stage arrival. */
        .rds-agent-photolayer {
          position: absolute;
          inset: 0;
        }

        /* ---- Liability note (on the dark chapter) ---- */
        .rds-agent-liability {
          display: flex;
          gap: var(--space-3);
          align-items: center;
          margin-top: var(--space-section-gap);
          max-width: var(--container-prose);
          padding: var(--space-4) var(--space-5);
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: var(--radius-lg);
        }

        /* DARK INSTRUMENT — scope dark surface/border tokens to the shell so the
           rail, active item, dividers and borders all read as one continuous
           dark chapter (not a light card floating on cream). The text tokens are
           already inverted by .rds-agents-stage and cascade in; these complete
           the picture so the rail's inverted (light) labels sit on dark. */
        .rds-agent-shell {
          --color-surface: #161412;
          --color-surface-sunken: #221f1c;
          --color-border: rgba(255, 255, 255, 0.12);
          --color-border-strong: rgba(255, 255, 255, 0.24);
          --color-divider: rgba(255, 255, 255, 0.1);
        }
        /* Soften the hero-surface bright top highlight (built for light glass) to
           a hairline on the dark instrument. */
        .rds-agent-shell.rds-hero-surface {
          box-shadow: var(--shadow-lg), inset 0 1px 0 rgba(255, 255, 255, 0.08);
        }

        /* radius-xl + layered shadow + inset top highlight come from
           .rds-hero-surface — keep border + clip here. */
        .rds-agent-shell {
          margin-top: var(--space-section-gap);
          display: grid;
          grid-template-columns: 1fr;
          border: 1px solid var(--color-border);
          background: var(--color-surface);
          overflow: hidden;
        }
        @media (min-width: 900px) {
          .rds-agent-shell {
            grid-template-columns: minmax(240px, 320px) 1fr;
          }
        }

        /* ---- Rail ---- */
        .rds-agent-rail {
          display: flex;
          flex-direction: row;
          gap: var(--space-2);
          padding: var(--space-3);
          background: var(--color-surface);
          overflow-x: auto;
          scroll-snap-type: x mandatory;
          border-bottom: 1px solid var(--color-divider);
        }
        @media (min-width: 900px) {
          .rds-agent-rail {
            flex-direction: column;
            gap: var(--space-1);
            padding: var(--space-3);
            overflow-x: visible;
            border-bottom: none;
            border-right: 1px solid var(--color-divider);
          }
        }

        .rds-agent-rail-item {
          position: relative;
          display: flex;
          align-items: center;
          gap: var(--space-3);
          flex: 0 0 auto;
          scroll-snap-align: start;
          text-align: left;
          padding: var(--space-3);
          padding-left: calc(var(--space-3) + 3px);
          border-radius: var(--radius-md);
          border: 1px solid transparent;
          background: transparent;
          color: var(--color-muted);
          cursor: pointer;
          transition: color var(--dur-fast) var(--ease-out),
            background var(--dur-fast) var(--ease-out),
            border-color var(--dur-fast) var(--ease-out),
            transform var(--dur-fast) var(--ease-out);
        }
        @media (min-width: 900px) {
          .rds-agent-rail-item { width: 100%; }
        }
        .rds-agent-rail-item:hover { color: var(--color-ink); transform: translateX(1px); }
        .rds-agent-rail-item.is-active {
          background: var(--color-surface-sunken);
          color: var(--color-ink);
        }
        /* Inset focus ring (NOT an outset outline): the mobile rail is an
           overflow-x:auto scroller, which clips a 2px outset ring at the top/
           bottom edges. An inset box-shadow rides inside the item so the focus
           indicator is never cropped on the horizontal rail, matching the
           tabpanel's inset-ring approach. */
        .rds-agent-rail-item:focus-visible {
          outline: none;
          box-shadow: inset 0 0 0 2px var(--color-focus-ring);
        }

        /* The sliding red active indicator (framer layoutId moves it between
           items). A short bar on the leading edge — left on desktop, bottom on
           the horizontal mobile rail — with a soft accent glow. */
        .rds-agent-rail-indicator {
          position: absolute;
          left: 3px;
          top: 50%;
          transform: translateY(-50%);
          width: 3px;
          height: 60%;
          border-radius: var(--radius-pill);
          background: var(--color-accent);
          box-shadow: var(--shadow-accent);
        }

        .rds-agent-rail-icon {
          display: inline-flex;
          flex-shrink: 0;
          color: inherit;
        }
        .rds-agent-rail-item.is-active .rds-agent-rail-icon { color: var(--color-accent); }
        .rds-agent-rail-text { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
        .rds-agent-rail-name {
          font-size: var(--text-sm);
          line-height: 1.25;
          font-weight: 600;
          color: inherit;
          white-space: nowrap;
        }
        .rds-agent-rail-audience {
          font-family: var(--font-mono);
          font-size: var(--text-mono);
          line-height: 1.2;
          letter-spacing: 0.02em;
          color: var(--color-faint);
          white-space: nowrap;
        }

        /* ---- Auto-advance control ---- */
        .rds-agent-controls {
          display: flex;
          justify-content: flex-end;
          margin-top: var(--space-3);
        }
        .rds-agent-playbtn {
          display: inline-flex;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-2) var(--space-3);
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
        .rds-agent-playbtn:hover { color: var(--color-ink); background: var(--color-surface-sunken); }
        .rds-agent-playbtn[aria-pressed='true'] {
          color: var(--color-ink);
          border-color: var(--color-border-strong);
        }
        .rds-agent-playbtn:focus-visible {
          outline: 2px solid var(--color-focus-ring);
          outline-offset: 2px;
        }
        /* The play control sits OUTSIDE the dark shell (in the Container), so it
           doesn't inherit the shell's dark surface tokens — give it the dark
           treatment directly so it reads as part of the dark chapter, not a
           bright pill floating on it. */
        .rds-agent-playbtn {
          background: rgba(255, 255, 255, 0.05);
          border-color: rgba(255, 255, 255, 0.14);
        }
        .rds-agent-playbtn:hover {
          background: rgba(255, 255, 255, 0.1);
        }

        /* ---- Stage ---- */
        .rds-agent-stage {
          position: relative;
          aspect-ratio: 4 / 3;
          overflow: hidden;
          /* Literal near-ink fallback (NOT var(--color-ink), which is inverted to
             a light value inside the dark chapter) so the stage never flashes
             light before a photo paints. */
          background: #0c0b0a;
        }
        /* The focusable tabpanel gets a clear inset focus ring (the photo fills
           the box, so an outset outline would be clipped by overflow:hidden). */
        .rds-agent-stage:focus-visible {
          outline: none;
          box-shadow: inset 0 0 0 3px var(--color-focus-ring);
        }
        @media (min-width: 900px) {
          .rds-agent-stage { aspect-ratio: 16 / 10; }
        }
        .rds-agent-photo {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .rds-agent-scrim {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            to bottom,
            rgba(14, 14, 14, 0) 22%,
            rgba(14, 14, 14, 0.45) 42%,
            rgba(14, 14, 14, 0.78) 70%,
            rgba(14, 14, 14, 0.94) 100%
          );
          pointer-events: none;
        }
        /* Subtle top vignette so the kicker keeps contrast on bright frames. */
        .rds-agent-vignette {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            to bottom,
            rgba(14, 14, 14, 0.18) 0%,
            rgba(14, 14, 14, 0) 30%
          );
          pointer-events: none;
        }
        /* Hairline inset ring — frames the photographic stage like a print. */
        .rds-agent-frame {
          position: absolute;
          inset: 0;
          pointer-events: none;
          box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.1);
        }
        .rds-agent-stage-content {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          padding: var(--space-6);
        }

        .rds-agent-kicker {
          display: inline-block;
          font-family: var(--font-mono);
          font-size: var(--text-mono);
          line-height: 1.2;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          color: #ffffff;
          /* Stronger shadow so the kicker clears contrast on the bright frames
             (ops-aisle, ops-control-room) where the top vignette is shallow. */
          text-shadow: 0 1px 4px rgba(0, 0, 0, 0.7), 0 0 2px rgba(0, 0, 0, 0.5);
        }
        .rds-agent-value {
          margin-top: var(--space-3);
          max-width: 46ch;
          font-size: var(--text-h3);
          line-height: var(--text-h3-lh);
          letter-spacing: -0.012em;
          font-weight: 700;
          color: #ffffff;
          text-shadow: 0 1px 8px rgba(0, 0, 0, 0.45);
        }
        @media (min-width: 900px) {
          .rds-agent-value { font-size: var(--text-h2); line-height: var(--text-h2-lh); }
        }
        .rds-agent-value-sub {
          margin-top: var(--space-2);
          font-size: var(--text-sm);
          line-height: var(--text-sm-lh);
          color: rgba(255, 255, 255, 0.88);
          text-shadow: 0 1px 4px rgba(0, 0, 0, 0.5);
        }

        /* ---- Beat ribbon ---- */
        .rds-beat-ribbon {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: var(--space-2);
          margin-top: var(--space-5);
        }
        .rds-beat-chip {
          display: inline-flex;
          align-items: center;
          gap: var(--space-2);
          padding: 0.375rem 0.625rem;
          border-radius: var(--radius-pill);
          font-family: var(--font-mono);
          font-size: var(--text-mono);
          line-height: 1.2;
          white-space: nowrap;
        }
        .rds-beat-chip--glass {
          /* Solid fallback first for browsers without backdrop-filter. */
          background: rgba(14, 14, 14, 0.6);
          color: #ffffff;
          border: 1px solid rgba(255, 255, 255, 0.24);
        }
        @supports ((backdrop-filter: blur(6px)) or (-webkit-backdrop-filter: blur(6px))) {
          .rds-beat-chip--glass {
            /* Darker tint so #fff text clears 4.5:1 even on the bright frames. */
            background: rgba(14, 14, 14, 0.42);
            -webkit-backdrop-filter: blur(8px);
            backdrop-filter: blur(8px);
          }
        }
        .rds-beat-chip--checkpoint {
          background: var(--color-accent);
          color: #ffffff;
          border: 1px solid var(--color-accent);
          font-weight: 600;
          box-shadow: var(--shadow-accent);
        }
        .rds-beat-arrow {
          display: inline-flex;
          flex: 0 0 auto;
          color: rgba(255, 255, 255, 0.5);
        }

        /* Soft/hard-write nuance, now visible (was a title-only tooltip). Sits
           just under the beat ribbon, in the dark scrim band. */
        .rds-agent-actionnote {
          display: block;
          margin-top: var(--space-3);
          font-size: var(--text-sm);
          line-height: var(--text-sm-lh);
          color: rgba(255, 255, 255, 0.9);
          text-shadow: 0 1px 4px rgba(0, 0, 0, 0.6);
        }

        .rds-agent-analog {
          display: block;
          margin-top: var(--space-4);
          font-family: var(--font-mono);
          font-size: var(--text-mono);
          line-height: var(--text-mono-lh);
          /* Raised from 0.82 so it clears 4.5:1 even where the analog sits near
             the lighter top of the bottom scrim ramp. */
          color: rgba(255, 255, 255, 0.95);
          text-shadow: 0 1px 4px rgba(0, 0, 0, 0.6);
        }

        @media (prefers-reduced-motion: reduce) {
          .rds-agent-rail-item,
          .rds-agent-rail-item:hover { transition: none; transform: none; }
          .rds-agent-photo { transition: none !important; }
          /* The static indicator paints in place — no slide. */
          .rds-agent-rail-indicator.is-static { transition: none; }
        }
      `}</style>
    </Section>
  );
}

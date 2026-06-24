import { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from 'framer-motion';
import {
  Section,
  Container,
  Eyebrow,
  Reveal,
  RevealGroup,
  RevealItem,
  Card,
  Icon,
  FlowDiagram,
  SPRING_SOFT,
  REVEAL_VIEWPORT,
  type IconName,
} from '../components/primitives';

/**
 * The Layer — the universal, customer-safe statement of what the one door IS
 * (draft §3 + §4), broadened per Round-3 to carry the platform value, not just
 * the operator problem.
 *
 * Shape: eyebrow "The layer" → the universal problem headline ("Data-rich.
 * Integration-poor.") → one supporting line → the pivot ("Capabilities, not
 * data.") → the 4 MCP value pillars (one door / humans + agents / agents that
 * finish / build once) → the cleaned FlowDiagram centerpiece (sources →
 * capability layer → person + agent), MCP footnote under it.
 *
 * Round-3: the operator-only time study (41/28/13) was REMOVED from here and
 * relocated to the Operator persona section — the page no longer opens with
 * operator pain. The FlowDiagram is the cleaned version (solid connectors only,
 * no dashed rails, no traveling dots, no shield/check row).
 *
 * Elevation pass: spring-cascade pillar reveal with interactive hover lift; the
 * pivot arrow draws in (rotate -8°→0 + fade) as a purposeful flourish on the
 * page's thesis line; the FlowDiagram centerpiece gets a restrained ±14px
 * scroll parallax. Internal rhythm is tightened (denser pillars, one generous
 * lead before the diagram) so the net section height holds while hierarchy
 * sharpens. Every motion is transform/opacity/filter only, in-view gated, and
 * collapses to its final state under prefers-reduced-motion. The FlowDiagram
 * connectors and the no-dots/no-shield rules are untouched.
 */

interface Pillar {
  icon: IconName;
  title: string;
  line: string;
}

const PILLARS: Pillar[] = [
  {
    icon: 'gate',
    title: 'One door, not N integrations',
    line: 'One permissioned entrance over Radius and RyderShare—not an integration per customer.',
  },
  {
    icon: 'person',
    title: 'Built for humans and AI alike',
    line: 'One permission engine answers a person and an AI agent the same way.',
  },
  {
    icon: 'agent',
    title: 'Agents that finish the work',
    line: 'Not just answers—agents watch, draft, and complete the workflow.',
  },
  {
    icon: 'packet',
    title: 'Build once, reuse everywhere',
    line: "Capabilities defined once—reachable by Ryder's tools or your own AI.",
  },
];

export default function TheLayer() {
  const reduce = useReducedMotion();

  // Restrained scroll parallax on the centerpiece only (transform-only, ±14px).
  // Skipped entirely under reduced motion so nothing binds to scroll.
  // The offset window ['start end','end start'] spans the diagram's full visible
  // pass, so the symmetric [+14 → -14] range resolves to 0 at its natural
  // mid-view rest (not a pre-offset paint). clamp:true guards against overshoot
  // beyond ±14 on very tall viewports where the window can compress — mirrors
  // the hero's robustness fix.
  const flowRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: flowRef,
    offset: ['start end', 'end start'],
  });
  const flowYActive = useTransform(scrollYProgress, [0, 1], [14, -14], { clamp: true });
  const flowY = reduce ? undefined : flowYActive;

  return (
    <Section id="the-gap" tone="surface" className="rds-section--major">
      <Container>
        {/* Header — eyebrow + a draw-in hairline + the universal headline. */}
        <Reveal as="div">
          <Eyebrow>The layer</Eyebrow>
        </Reveal>
        <Reveal
          as="h2"
          y={28}
          delay={0.05}
          blur
          style={{
            fontSize: 'var(--text-h2)',
            lineHeight: 'var(--text-h2-lh)',
            letterSpacing: '-0.024em',
            marginTop: 'var(--space-3)',
            maxWidth: 'var(--container-prose)',
          }}
        >
          Data-rich. Integration-poor.
        </Reveal>
        <Reveal
          as="p"
          y={14}
          delay={0.1}
          style={{
            marginTop: 'var(--space-4)',
            maxWidth: 'var(--container-prose)',
            fontSize: 'var(--text-lead)',
            lineHeight: 'var(--text-lead-lh)',
            color: 'var(--color-body)',
            letterSpacing: '-0.006em',
          }}
        >
          Every shipment already holds the answer—getting to it means waiting on
          a human in the middle.
        </Reveal>

        {/* Pivot row — the turn from problem to answer, made visual: the arrow
            draws in (rotate -8°→0 + fade) so the page's thesis line lands with a
            small, purposeful flourish. */}
        <Reveal className="rds-layer-pivot" y={16}>
          <PivotArrow reduce={!!reduce} />
          <span className="rds-layer-pivot-text">
            <span className="rds-layer-pivot-kicker">The fix isn't more data</span>
            <h3 className="rds-layer-pivot-head">Capabilities, not data.</h3>
          </span>
        </Reveal>

        {/* The 4 MCP value pillars — the page's value spine. A true spring
            cascade (L→R ripple) with interactive hover lift so they read as
            tactile, not flat. Tightened internal density holds section height. */}
        <RevealGroup
          className="rds-layer-pillars"
          stagger={0.06}
          style={{ marginTop: 'var(--space-6)' }}
        >
          {PILLARS.map((p) => (
            <RevealItem key={p.title} y={20}>
              <Card interactive className="rds-layer-pillar" style={{ background: 'var(--color-canvas)' }}>
                <span aria-hidden className="rds-layer-pillar-icon">
                  <Icon name={p.icon} size={20} />
                </span>
                <h4 className="rds-layer-pillar-title">{p.title}</h4>
                <p className="rds-layer-pillar-line">{p.line}</p>
              </Card>
            </RevealItem>
          ))}
        </RevealGroup>

        {/* The cleaned FlowDiagram — sources → capability layer → person +
            agent. The one generous breath of the section leads into it; a
            restrained ±14px scroll parallax gives it quiet depth. Solid
            connectors only; no dashed rails, no packet dots, no shield/check
            row (Round-3 cleanup, untouched). */}
        <Reveal style={{ marginTop: 'var(--space-section-lead)' }}>
          <motion.div ref={flowRef} style={flowY ? { y: flowY } : undefined}>
            <FlowDiagram
              sources={[
                { label: 'Radius', sub: 'Execution data' },
                { label: 'RyderShare', sub: 'Visibility data' },
              ]}
              gate={{
                label: 'Capability layer',
                sub: 'permissioned per request',
              }}
              consumers={[
                { icon: 'person', label: 'A person', sub: 'Plain-language questions' },
                { icon: 'agent', label: 'An AI agent', sub: 'The busywork, on your behalf' },
              ]}
              mcpNote="Built on MCP, the open standard for how AI agents call governed tools."
            />
          </motion.div>
        </Reveal>
      </Container>

      <style>{`
        /* Pivot row — arrow + kicker + the principle headline. */
        .rds-layer-pivot {
          margin-top: var(--space-6);
          display: flex;
          align-items: center;
          gap: var(--space-4);
        }
        .rds-layer-pivot-arrow {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 44px;
          height: 44px;
          flex-shrink: 0;
          border-radius: var(--radius-pill);
          border: 1px solid var(--color-border);
          background: var(--color-surface);
          color: var(--color-ink);
          box-shadow: var(--shadow-sm);
        }
        .rds-layer-pivot-text { display: block; min-width: 0; }
        .rds-layer-pivot-kicker {
          display: block;
          font-family: var(--font-mono);
          font-size: var(--text-mono);
          line-height: var(--text-mono-lh);
          letter-spacing: 0.04em;
          text-transform: uppercase;
          color: var(--color-faint);
        }
        .rds-layer-pivot-head {
          margin-top: var(--space-1);
          font-size: var(--text-h2);
          line-height: var(--text-h2-lh);
          letter-spacing: -0.018em;
          color: var(--color-ink);
        }

        /* MCP value pillars — the value spine. Denser internal rhythm than the
           prior flat cards (space-4 padding, 36px icon chip) so vertical height
           is recovered while the cascade + hover make them feel interactive. */
        .rds-layer-pillars {
          display: grid;
          grid-template-columns: 1fr;
          gap: var(--space-3);
        }
        .rds-layer-pillar {
          height: 100%;
          padding: var(--space-4);
          /* Resting fill leans to canvas (passed via Card style so it beats the
             inline base) so the card edge reads on the white section without
             depending on the faint sm shadow alone. */
        }
        .rds-layer-pillar-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          border-radius: var(--radius-md);
          background: var(--color-surface-sunken);
          color: var(--color-ink);
          margin-bottom: var(--space-2);
        }
        .rds-layer-pillar-title {
          font-size: var(--text-h4);
          line-height: var(--text-h4-lh);
          letter-spacing: -0.01em;
          font-weight: 600;
          color: var(--color-ink);
        }
        .rds-layer-pillar-line {
          margin-top: var(--space-2);
          font-size: var(--text-body);
          line-height: var(--text-body-lh);
          color: var(--color-body);
        }

        @media (min-width: 640px) {
          .rds-layer-pillars { grid-template-columns: 1fr 1fr; }
        }
        @media (min-width: 1024px) {
          .rds-layer-pillars {
            grid-template-columns: repeat(4, 1fr);
            gap: var(--space-4);
          }
        }
      `}</style>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* Pivot arrow — draws in (rotate -8°→0 + fade) once the row reveals.   */
/* Inherits the parent <Reveal> visibility via variants so it rides the */
/* same in-view trigger; collapses to a static arrow under reduced      */
/* motion. Transform/opacity only.                                      */
/* ------------------------------------------------------------------ */
function PivotArrow({ reduce }: { reduce: boolean }) {
  if (reduce) {
    return (
      <span aria-hidden className="rds-layer-pivot-arrow">
        <Icon name="arrow" size={22} />
      </span>
    );
  }

  const variants: Variants = {
    hidden: { opacity: 0, rotate: -8, scale: 0.9 },
    visible: { opacity: 1, rotate: 0, scale: 1, transition: SPRING_SOFT },
  };

  return (
    <motion.span
      aria-hidden
      className="rds-layer-pivot-arrow"
      variants={variants}
      initial="hidden"
      whileInView="visible"
      viewport={{ ...REVEAL_VIEWPORT, amount: 0.6 }}
    >
      <Icon name="arrow" size={22} />
    </motion.span>
  );
}

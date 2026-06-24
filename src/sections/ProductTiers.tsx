import { motion, useReducedMotion, type Variants } from 'framer-motion';
import {
  Section,
  Container,
  Eyebrow,
  Button,
  Badge,
  Icon,
  Card,
  Reveal,
  RevealGroup,
  RevealItem,
  SPRING_SNAP,
} from '../components/primitives';
import type { IconName } from '../components/primitives';

/**
 * The Product — Ask · Automate · Stream (§7 + §7.1), recast as three distinct products.
 *
 * Ask = an in-product chatbot inside RyderShare/Radius. Automate = MCP, the open
 * protocol that lets agents (ours or yours) act on your behalf. Stream = Kafka
 * data-as-a-product, governed real-time event feeds piped to your own stack.
 * Three different shapes — conversation, action, data — not three flavors of one.
 *
 * Each tier card carries a distinct icon + one value line + one proof line.
 * Stream keeps its Enterprise badge, event chips, and tenant-isolated/SLO-backed
 * proof in the dedicated band below the cards.
 *
 * PROOF AFFORDANCE: one shared <ProofLine> primitive backs every proof beat —
 * the three tier cards AND the Stream band — so they cannot drift. Always a
 * shieldCheck glyph (16px, --color-muted) + --color-body text above a leading
 * top-border separator. "Proof = verifiable" reads the same everywhere.
 *
 * Red is reserved: it appears here only via Button variant="primary" (reserved
 * red role #3). Tier icons, badges, and chips stay ink/neutral — no red wash.
 *
 * ELEVATION: cards cascade in with the shared spring + Card hover/press; the
 * Enterprise card gets the inset-highlight glass border to read as the premium
 * option; the Stream band is trimmed to one compact .rds-hero-surface row with
 * its event chips populating like a data feed (0.04 stagger + per-chip hover);
 * the duplicated secondary CTA is dropped (Closing carries both). All motion is
 * transform/opacity only, in-view gated, and short-circuits under reduced motion.
 */

interface Tier {
  id: string;
  icon: IconName;
  name: string;
  /** The one value line — what the product IS. */
  line: string;
  /** One proof line under the value line. */
  proof: string;
  /** A single muted audience sub-line. */
  forWhom?: string;
  badge?: string;
  enterprise?: boolean;
}

const tiers: Tier[] = [
  {
    id: 'ask',
    icon: 'chat',
    name: 'Ask',
    line: 'A conversational assistant built into RyderShare and Radius—type a plain question, get a sourced answer in seconds, without leaving the screen you already work in.',
    proof: 'The 80% of routine status questions, answered in-product—each reply cites its source and timestamp.',
    forWhom: 'For anyone already in the portal.',
  },
  {
    id: 'automate',
    icon: 'agent',
    name: 'Automate',
    line: "MCP—the open protocol that lets agents act on your behalf. Point Ryder's agents, or your own AI, at the same governed door and let them complete the workflow.",
    proof: 'Read-first and human-in-the-loop: anything that leaves the building waits for a person to approve. Built on MCP, the open standard.',
    forWhom: 'For teams bringing their own AI.',
  },
  {
    id: 'stream',
    icon: 'database',
    name: 'Stream',
    badge: 'Enterprise',
    enterprise: true,
    line: 'Governed, real-time event streams—Kafka topics piped straight into your own stack as a data product you can build on.',
    proof: "Tenant-isolated, schema-stable, SLO-backed—your freight, never anyone else's.",
    forWhom: 'For enterprise shippers with their own data and AI teams.',
  },
];

const eventChips = ['load', 'leg', 'stop', 'gps_update', 'eta_change', 'exception'];

/** Inset glass-highlight appended to the Enterprise card + Stream band shadows. */
const INSET_HIGHLIGHT = 'inset 0 1px 0 rgba(255,255,255,.6)';

/**
 * The one proof affordance, shared by the tier cards and the Stream band so they
 * can never drift: shieldCheck (16px, --color-muted) + --color-body text, sitting
 * above a leading top-border separator. "Proof = verifiable" — one register.
 */
function ProofLine({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        display: 'flex',
        gap: 'var(--space-2)',
        alignItems: 'flex-start',
        paddingTop: 'var(--space-3)',
        borderTop: '1px solid var(--color-border)',
      }}
    >
      <span aria-hidden style={{ color: 'var(--color-muted)', flexShrink: 0, marginTop: 2 }}>
        <Icon name="shieldCheck" size={16} />
      </span>
      <p
        style={{
          fontSize: 'var(--text-sm)',
          lineHeight: 'var(--text-sm-lh)',
          color: 'var(--color-body)',
          margin: 0,
        }}
      >
        {children}
      </p>
    </div>
  );
}

function TierCard({ tier }: { tier: Tier }) {
  return (
    <RevealItem style={{ display: 'flex' }}>
      <Card
        interactive
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-4)',
          padding: 'var(--space-6)',
          width: '100%',
          // Enterprise reads as the premium option: stronger border + the
          // hero-surface inset highlight + a heavier rest shadow.
          border: tier.enterprise
            ? '1px solid var(--color-border-strong)'
            : '1px solid var(--color-border)',
          boxShadow: tier.enterprise
            ? `var(--shadow-md), ${INSET_HIGHLIGHT}`
            : 'var(--shadow-sm)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          <span
            aria-hidden
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 44,
              height: 44,
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
              background: 'var(--color-surface-sunken)',
              color: 'var(--color-ink)',
              flexShrink: 0,
            }}
          >
            <Icon name={tier.icon} size={22} />
          </span>
          <h3
            style={{
              fontSize: 'var(--text-h3)',
              lineHeight: 'var(--text-h3-lh)',
              letterSpacing: '-0.012em',
              color: 'var(--color-ink)',
              margin: 0,
            }}
          >
            {tier.name}
          </h3>
          {tier.badge ? (
            <span style={{ marginLeft: 'auto' }}>
              <Badge tone="neutral">{tier.badge}</Badge>
            </span>
          ) : null}
        </div>

        <p
          style={{
            fontSize: 'var(--text-body)',
            lineHeight: 'var(--text-body-lh)',
            color: 'var(--color-ink)',
            margin: 0,
          }}
        >
          {tier.line}
        </p>

        <ProofLine>{tier.proof}</ProofLine>

        {tier.forWhom ? (
          <p
            style={{
              marginTop: 'auto',
              paddingTop: 'var(--space-2)',
              fontSize: 'var(--text-sm)',
              lineHeight: 'var(--text-sm-lh)',
              color: 'var(--color-muted)',
              margin: 0,
            }}
          >
            {tier.forWhom}
          </p>
        ) : null}
      </Card>
    </RevealItem>
  );
}

/**
 * Event chip that populates like a data feed: it inherits the parent
 * RevealGroup's cascade (0.04 stagger) and gets a tactile hover lift + press on
 * the shared SPRING_SNAP. Reduced motion renders it static.
 */
function EventChip({ label, reduce }: { label: string; reduce: boolean }) {
  const item: Variants = {
    hidden: { opacity: 0, y: 8 },
    visible: { opacity: 1, y: 0, transition: SPRING_SNAP },
  };

  const chipStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '0.4375rem 0.75rem',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--color-border)',
    background: 'var(--color-surface-sunken)',
    color: 'var(--color-body)',
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-mono)',
    lineHeight: 1.3,
    fontWeight: 500,
  };

  if (reduce) {
    return <span style={chipStyle}>{label}</span>;
  }

  return (
    <motion.span
      variants={item}
      whileHover={{ y: -2, borderColor: 'var(--color-border-strong)' }}
      whileTap={{ scale: 0.98 }}
      transition={SPRING_SNAP}
      style={chipStyle}
    >
      {label}
    </motion.span>
  );
}

export default function ProductTiers() {
  const reduce = useReducedMotion() ?? false;

  return (
    <Section id="product" tone="surface-2" className="rds-section--major">
      <Container>
        <Reveal>
          <Eyebrow>The Product</Eyebrow>
        </Reveal>
        <Reveal y={28} delay={0.04} blur>
          <h2
            style={{
              fontSize: 'var(--text-h1)',
              lineHeight: 'var(--text-h1-lh)',
              letterSpacing: '-0.02em',
              color: 'var(--color-ink)',
              marginTop: 'var(--space-3)',
              maxWidth: 'var(--container-prose)',
            }}
          >
            Three ways in: ask, automate, stream.
          </h2>
        </Reveal>
        <Reveal y={14} delay={0.09}>
          <p
            style={{
              fontSize: 'var(--text-lead)',
              lineHeight: 'var(--text-lead-lh)',
              letterSpacing: '-0.006em',
              color: 'var(--color-body)',
              marginTop: 'var(--space-4)',
              maxWidth: 'var(--container-prose)',
            }}
          >
            One governed source—Radius and RyderShare on Anton—reached through the same permission
            engine.
          </p>
        </Reveal>

        {/* Three tier cards — cascade reveal + Card hover lift/press. The major
            headline-to-centerpiece lead opens the breathing room here. */}
        <RevealGroup
          stagger={0.08}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 'var(--space-5)',
            marginTop: 'var(--space-section-lead)',
            alignItems: 'stretch',
          }}
        >
          {tiers.map((tier) => (
            <TierCard key={tier.id} tier={tier} />
          ))}
        </RevealGroup>

        {/* Stream / Enterprise band — trimmed to one compact glass row. The two
            columns sit side-by-side at desktop; all Kafka/tenant proof retained. */}
        <Reveal y={20}>
          <div
            className="rds-hero-surface"
            style={{
              marginTop: 'var(--space-section-gap)',
              background: 'var(--color-surface)',
              padding: 'clamp(var(--space-5), 3vw, var(--space-6))',
            }}
          >
            <div
              className="rds-stream-grid"
              style={{ display: 'grid', gap: 'var(--space-5)', alignItems: 'start' }}
            >
              {/* Intro — headline + the event chips carry the visual */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                  <Eyebrow color="muted">Stream</Eyebrow>
                  <Badge tone="neutral">Enterprise</Badge>
                </div>
                <h3
                  style={{
                    fontSize: 'var(--text-h2)',
                    lineHeight: 'var(--text-h2-lh)',
                    letterSpacing: '-0.018em',
                    color: 'var(--color-ink)',
                    margin: 0,
                  }}
                >
                  Kafka topics, as a data product.
                </h3>
                {/* Event chips populate like a feed: fast 0.04 cascade. */}
                <RevealGroup
                  stagger={0.04}
                  amount={0.4}
                  style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}
                >
                  {eventChips.map((c) => (
                    <EventChip key={c} label={c} reduce={reduce} />
                  ))}
                </RevealGroup>
              </div>

              {/* One proof line — same shared affordance as the tier cards */}
              <ProofLine>
                Tenant-isolated, schema-stable, SLO-backed—your freight, never anyone else's.
              </ProofLine>
            </div>
          </div>
        </Reveal>

        {/* Single primary CTA — Closing carries the secondary "Connect your AI",
            so we drop the duplicate here to cut CTA fatigue. */}
        <Reveal y={14}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 'var(--space-4)',
              marginTop: 'var(--space-section-gap)',
            }}
          >
            <Button variant="primary" size="lg" href="#closing">
              Talk to your Ryder team
            </Button>
          </div>
        </Reveal>
      </Container>

      <style>{`
        @media (min-width: 960px) {
          .rds-stream-grid {
            grid-template-columns: 5fr 7fr;
          }
        }
      `}</style>
    </Section>
  );
}

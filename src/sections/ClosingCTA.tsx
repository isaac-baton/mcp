import { motion, useReducedMotion } from 'framer-motion';
import type { IconName } from '../components/primitives';
import {
  Section,
  Container,
  Eyebrow,
  Button,
  ProvenanceLine,
  AmbientMesh,
  Reveal,
  RevealGroup,
  RevealItem,
  Icon,
  SPRING_SOFT,
} from '../components/primitives';

/**
 * Closing CTA (§9, absorbs Trust §8). "This is where your visibility is going."
 *
 * Spare and confident: headline + one line + a compact 4-icon trust-row that
 * absorbs the entire former Trust section (Permissioned · Sourced ·
 * Human-in-the-loop · Yours) + two CTAs + the persistent ProvenanceLine. A
 * faint AmbientMesh sits behind it so the section reads as a live network, not
 * a flat footer.
 *
 * CLOSING BEAT: this section bookends the hero. The headline block sits inside
 * .rds-accent-glow (faint 6% red radial wash — a wash on the section, not a
 * control, so the four-role red rule holds) and reveals with a headline
 * blur-in, mirroring the hero entrance. The trust-row glyphs scale in (0.8->1)
 * on a tight spring cascade so the row assembles rather than appearing whole.
 * Section padding opens up via .rds-section--major.
 *
 * Reserved red appears only on the primary CTA (role #3), which carries the
 * shared sheen-sweep + accent-shadow hover from Button. The trust-row glyphs
 * stay neutral ink so red remains a punctuation mark, not a wash. All motion
 * runs through the shared primitives / SPRING_SOFT, which honor
 * prefers-reduced-motion (final state, no transform); AmbientMesh + accent-glow
 * + sheen all freeze under the same query. Tight em dashes throughout.
 */

interface TrustItem {
  icon: IconName;
  label: string;
}

// Trust folded in from the former §8 Trust section: four one-line chips, no
// paragraph bodies. The single strongest idea from each old pillar survives as
// a glyph + label; the full prose is gone.
const TRUST_ROW: TrustItem[] = [
  { icon: 'shieldCheck', label: 'Permissioned' },
  { icon: 'clock', label: 'Sourced' },
  { icon: 'person', label: 'Human-in-the-loop' },
  { icon: 'lock', label: 'Yours' },
];

export default function ClosingCTA() {
  const reduce = useReducedMotion();

  // Per-item glyph scale-in (0.8->1) layered on top of the RevealItem cascade.
  // A small lead delay lets the glyph settle just AFTER its chip rises, so each
  // item reads as the page's signature two-beat — "lands, then comes alive" —
  // rather than the row and its glyphs popping in one flat motion. Collapses to
  // static under reduced motion. Transform/opacity only.
  const glyphVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: { opacity: 1, scale: 1, transition: { ...SPRING_SOFT, delay: 0.08 } },
  };

  return (
    <Section
      id="closing"
      tone="canvas"
      className="rds-closing rds-section--major"
    >
      <style>{`.rds-closing { position: relative; overflow: hidden; }`}</style>
      <AmbientMesh opacity={0.04} />

      <Container width="prose">
        <div
          className="rds-accent-glow"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
          }}
        >
          <Reveal y={12}>
            <Eyebrow>The path to your data</Eyebrow>
          </Reveal>

          <Reveal y={28} delay={0.05} blur>
            <h2
              style={{
                fontSize: 'var(--text-h1)',
                lineHeight: 'var(--text-h1-lh)',
                letterSpacing: '-0.024em',
                fontWeight: 700,
                color: 'var(--color-ink)',
                marginTop: 'var(--space-3)',
                maxWidth: '16ch',
                textWrap: 'balance',
              }}
            >
              This is where your visibility is going.
            </h2>
          </Reveal>

          <Reveal y={14} delay={0.12}>
            <p
              style={{
                fontSize: 'var(--text-lead)',
                lineHeight: 'var(--text-lead-lh, 1.5)',
                color: 'var(--color-body)',
                marginTop: 'var(--space-4)',
                maxWidth: '44ch',
              }}
            >
              The data Ryder already runs on—now on call for your people and your
              AI.
            </p>
          </Reveal>

          {/* Trust-row absorbed from §8: permissioned · scoped · cited. Each
              glyph scale-pops in on a tight spring cascade so the row assembles. */}
          <RevealGroup
            as="ul"
            stagger={0.06}
            delayChildren={0.2}
            style={{
              listStyle: 'none',
              margin: 'var(--space-section-lead) 0 0',
              padding: 0,
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: 'var(--space-3) var(--space-6)',
            }}
          >
            {TRUST_ROW.map((item) => (
              <RevealItem as="li" y={14} key={item.label}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 'var(--space-2)',
                    fontSize: 'var(--text-sm)',
                    color: 'var(--color-body)',
                    letterSpacing: '-0.004em',
                  }}
                >
                  <motion.span
                    aria-hidden
                    style={{ display: 'inline-flex', flexShrink: 0 }}
                    variants={reduce ? undefined : glyphVariants}
                  >
                    <Icon
                      name={item.icon}
                      size={18}
                      style={{ color: 'var(--color-muted)' }}
                    />
                  </motion.span>
                  {item.label}
                </span>
              </RevealItem>
            ))}
          </RevealGroup>

          <Reveal
            delay={0.34}
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: 'var(--space-3)',
              marginTop: 'var(--space-6)',
            }}
          >
            <Button
              variant="primary"
              size="lg"
              href="mailto:radius@ryder.com?subject=Radius"
              iconRight={<ArrowRight />}
            >
              Talk to your Ryder team
            </Button>
            <Button variant="secondary" size="lg" href="#product">
              Connect your AI
            </Button>
          </Reveal>

          <Reveal delay={0.42} style={{ marginTop: 'var(--space-5)' }}>
            <ProvenanceLine
              variant="persistent"
              scope="Scoped to you"
              source="the record"
              timestamp="from day one"
            />
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}

/** Inline chevron for the primary CTA. Neutral — inherits currentColor. */
function ArrowRight() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M3.5 8h9M9 4.5L12.5 8 9 11.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

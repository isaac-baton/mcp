import Icon, { type IconName } from './Icon';

export interface FlowSource {
  label: string;
  sub: string;
}
export interface FlowConsumer {
  icon: IconName;
  label: string;
  sub: string;
}
export interface FlowGate {
  label: string;
  sub: string;
  /**
   * Deprecated. The "who · role · cost center · tenant" check row beneath the
   * diagram was removed in the Round-3 cleanup; the field is kept optional so
   * existing callers compile unchanged. It is no longer rendered.
   */
  checkLine?: string;
}

export interface FlowDiagramProps {
  sources: FlowSource[];
  gate: FlowGate;
  consumers: FlowConsumer[];
  /** One-line MCP footnote rendered in mono under the diagram. */
  mcpNote?: string;
  className?: string;
}

/**
 * The page's centerpiece illustration: data sources → a single permissioned
 * capability layer → a person + an AI agent, connected by simple SOLID arrows.
 *
 * Round-3 cleanup: the dashed/dotted packet rails, the traveling-dot packet
 * animation, the pulsing shield-check, and the "who · role · cost center ·
 * tenant" check row were all removed. What remains is a clean, confident,
 * mostly-static diagram. Layout uses a responsive 5-column grid (sources ·
 * connector · gate · connector · consumers) that stacks below 860px.
 *
 * Accessibility: role="img" with a full aria-label. There is no looping motion,
 * so nothing needs to be gated on prefers-reduced-motion here; a gentle
 * scroll-reveal can be applied by the caller by wrapping in <Reveal>.
 */
export default function FlowDiagram({
  sources,
  gate,
  consumers,
  mcpNote,
  className,
}: FlowDiagramProps) {
  const ariaLabel = `How Radius works: ${sources
    .map((s) => s.label)
    .join(' and ')} flow through a single permissioned capability layer, where every request passes an identity and permission check, out to ${consumers
    .map((c) => c.label)
    .join(' and ')}.`;

  return (
    <div
      role="img"
      aria-label={ariaLabel}
      className={className}
      style={{
        position: 'relative',
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-xl)',
        boxShadow: 'var(--shadow-md)',
        padding: 'clamp(var(--space-5), 4vw, var(--space-8))',
      }}
    >
      <div className="rds-flow-grid">
        {/* LEFT — data sources */}
        <div className="rds-flow-col">
          <ColLabel>Data sources</ColLabel>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            {sources.map((s) => (
              <SourceCard key={s.label} icon="database" title={s.label} sub={s.sub} />
            ))}
          </div>
          <FoundationTag>on the Anton data platform</FoundationTag>
        </div>

        {/* connector */}
        <div className="rds-flow-connector" aria-hidden>
          <div className="rds-flow-rail" />
          <div className="rds-flow-arrowhead" />
        </div>

        {/* CENTER — the capability layer */}
        <div className="rds-flow-col rds-flow-col--center">
          <ColLabel>The one door</ColLabel>
          <div style={{ position: 'relative', textAlign: 'center' }}>
            <div
              style={{
                position: 'relative',
                background: 'var(--color-surface-2)',
                border: '1px solid var(--color-border-strong)',
                borderRadius: 'var(--radius-lg)',
                padding: 'var(--space-5)',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <div style={{ display: 'inline-flex', marginBottom: 'var(--space-3)', color: 'var(--color-ink)' }}>
                <Icon name="gate" size={32} />
              </div>
              <div
                style={{
                  fontSize: 'var(--text-h3)',
                  lineHeight: 'var(--text-h3-lh)',
                  letterSpacing: '-0.012em',
                  fontWeight: 600,
                  color: 'var(--color-ink)',
                }}
              >
                {gate.label}
              </div>
              {/* Spec label — the loudest of the three mono lines: it
                  describes the hero element, so it reads as ink-weight spec
                  copy, not boilerplate. */}
              <div
                style={{
                  marginTop: 'var(--space-2)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 'var(--text-mono)',
                  lineHeight: 'var(--text-mono-lh)',
                  fontWeight: 500,
                  color: 'var(--color-ink)',
                }}
              >
                {gate.sub}
              </div>
            </div>
          </div>
        </div>

        {/* connector */}
        <div className="rds-flow-connector" aria-hidden>
          <div className="rds-flow-rail" />
          <div className="rds-flow-arrowhead" />
        </div>

        {/* RIGHT — consumers */}
        <div className="rds-flow-col">
          <ColLabel>Who reaches in</ColLabel>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            {consumers.map((c) => (
              <ConsumerCard key={c.label} icon={c.icon} title={c.label} sub={c.sub} />
            ))}
          </div>
        </div>
      </div>

      {mcpNote ? (
        // The third mono line — the MCP footnote. Differentiated from the other
        // two mono lines (the ink-weight gate spec + the sunken-pill foundation
        // badge) by a leading uppercase "STANDARD" mono kicker so it reads
        // clearly as a footnote category, not another soft-grey wash. The
        // kicker sits a step above the body in weight/color; the note sits at
        // --color-muted (one step up from --color-faint) so the three lines now
        // have three distinct registers.
        <p
          style={{
            marginTop: 'var(--space-5)',
            paddingTop: 'var(--space-4)',
            borderTop: '1px solid var(--color-divider)',
            fontFamily: 'var(--font-mono)',
            fontSize: 'var(--text-mono)',
            lineHeight: 'var(--text-mono-lh)',
            color: 'var(--color-muted)',
          }}
        >
          <span
            style={{
              fontWeight: 600,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: 'var(--color-faint)',
              marginRight: 'var(--space-2)',
            }}
          >
            Standard
          </span>
          {mcpNote}
        </p>
      ) : null}

      <style>{FLOW_CSS}</style>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Cards + labels                                                      */
/* ------------------------------------------------------------------ */
function ColLabel({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        fontSize: 'var(--text-eyebrow)',
        lineHeight: 'var(--text-eyebrow-lh)',
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        fontWeight: 600,
        color: 'var(--color-faint)',
        marginBottom: 'var(--space-3)',
      }}
    >
      {children}
    </div>
  );
}

function SourceCard({ icon, title, sub }: { icon: IconName; title: string; sub: string }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--space-3)',
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-md)',
        padding: 'var(--space-3) var(--space-4)',
      }}
    >
      <span aria-hidden style={{ color: 'var(--color-ink)', flexShrink: 0, display: 'inline-flex' }}>
        <Icon name={icon} size={22} />
      </span>
      <span style={{ minWidth: 0 }}>
        <span style={{ display: 'block', fontSize: 'var(--text-body)', fontWeight: 600, color: 'var(--color-ink)' }}>{title}</span>
        <span style={{ display: 'block', fontSize: 'var(--text-cap)', lineHeight: 'var(--text-cap-lh)', color: 'var(--color-faint)' }}>{sub}</span>
      </span>
    </div>
  );
}

function ConsumerCard({ icon, title, sub }: { icon: IconName; title: string; sub: string }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--space-3)',
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-md)',
        padding: 'var(--space-3) var(--space-4)',
      }}
    >
      <span aria-hidden style={{ color: 'var(--color-ink)', flexShrink: 0, display: 'inline-flex' }}>
        <Icon name={icon} size={24} />
      </span>
      <span style={{ minWidth: 0 }}>
        <span style={{ display: 'block', fontSize: 'var(--text-body)', fontWeight: 600, color: 'var(--color-ink)' }}>{title}</span>
        <span style={{ display: 'block', fontSize: 'var(--text-cap)', lineHeight: 'var(--text-cap-lh)', color: 'var(--color-faint)' }}>{sub}</span>
      </span>
    </div>
  );
}

function FoundationTag({ children }: { children: React.ReactNode }) {
  // Quiet tech badge — the sunken pill is its differentiator, so the text
  // sits at --color-faint to read clearly below the gate spec label.
  // A small database glyph marks it as a "what it runs on" badge, not prose.
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 'var(--space-2)',
        marginTop: 'var(--space-2)',
        padding: 'var(--space-2) var(--space-3)',
        background: 'var(--color-surface-sunken)',
        borderRadius: 'var(--radius-sm)',
        fontFamily: 'var(--font-mono)',
        fontSize: 'var(--text-mono)',
        lineHeight: 'var(--text-mono-lh)',
        color: 'var(--color-faint)',
        textAlign: 'center',
      }}
    >
      <span aria-hidden style={{ flexShrink: 0, display: 'inline-flex', opacity: 0.8 }}>
        <Icon name="database" size={14} />
      </span>
      <span>{children}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Layout CSS — solid connectors only, no dashed rails, no packets.    */
/* ------------------------------------------------------------------ */
const FLOW_CSS = `
.rds-flow-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-4);
  align-items: stretch;
}
.rds-flow-col { min-width: 0; }
.rds-flow-connector {
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  min-height: var(--space-6);
}
.rds-flow-rail {
  width: 2px;
  height: var(--space-6);
  background: var(--color-border-strong);
  border-radius: 1px;
}
.rds-flow-arrowhead {
  position: absolute;
  width: 8px;
  height: 8px;
  border-right: 2px solid var(--color-border-strong);
  border-bottom: 2px solid var(--color-border-strong);
  transform: rotate(45deg);
  bottom: 0;
}

@media (min-width: 860px) {
  .rds-flow-grid {
    grid-template-columns: 1fr auto 1.15fr auto 1fr;
    align-items: center;
    gap: var(--space-4);
  }
  .rds-flow-connector {
    min-height: 0;
    width: clamp(40px, 6vw, 80px);
  }
  .rds-flow-rail { width: 100%; height: 2px; }
  .rds-flow-arrowhead { bottom: auto; right: 0; transform: rotate(-45deg); }
}
`;

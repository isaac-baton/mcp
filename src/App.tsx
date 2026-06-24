import Nav from './sections/Nav';
import Hero from './sections/Hero';
import TheLayer from './sections/TheLayer';
import PersonaSection from './sections/PersonaSection';
import Agents from './sections/Agents';
import ProductTiers from './sections/ProductTiers';
import ClosingCTA from './sections/ClosingCTA';
import Footer from './sections/Footer';
import { Badge } from './components/primitives';
import type { StatStripStat } from './components/primitives';
import { personas, carrierRoadmap } from './data/personas';

/**
 * Round-3 render order: Nav → Hero → TheLayer → three persona sections in
 * Customer-first order (shipper id="personas" → operator → manager) → Agents →
 * ProductTiers → ClosingCTA → Footer.
 *
 * The old switcher-based PersonaConsole has been removed entirely. Each persona
 * is now its own PersonaSection. Persona objects come from src/data/personas.ts
 * — copy is never inlined here.
 */

const shipper = personas.find((p) => p.id === 'shipper')!;
const operator = personas.find((p) => p.id === 'operator')!;
const manager = personas.find((p) => p.id === 'manager')!;

// The operator-time-study figures, relocated out of TheLayer to the operator's
// section (this is where operator pain belongs). Cites kept verbatim.
const OPERATOR_STATS: StatStripStat[] = [
  { value: 41, suffix: '%', label: 'of the day spent moving information that already exists', cite: 'operator time study, 2026' },
  { value: 28, suffix: '%', label: 'of that day lost to email', cite: 'operator time study, 2026' },
  { value: 13, suffix: '%', label: 'lost to Teams', cite: 'operator time study, 2026' },
];

/** Carrier roadmap, reduced to a single disabled "Coming" teaser at the end of the AM section. */
function CarrierTeaser() {
  return (
    <div
      id="carrier-roadmap-panel"
      role="region"
      aria-label="Carrier roadmap"
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 'var(--space-3)',
        maxWidth: 'var(--container-prose)',
        padding: 'var(--space-4) var(--space-5)',
        background: 'var(--color-surface)',
        border: '1px dashed var(--color-border-strong)',
        borderRadius: 'var(--radius-lg)',
      }}
    >
      <Badge tone="roadmap">{carrierRoadmap.badge}</Badge>
      <p style={{ fontSize: 'var(--text-sm)', lineHeight: 'var(--text-sm-lh)', color: 'var(--color-body)', margin: 0 }}>
        {carrierRoadmap.body}
      </p>
    </div>
  );
}

export default function App() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <TheLayer />

        {/* The persona trio is a CRESCENDO into the dark Agents apex, not three
            identical consoles. Customer gets the scarce interactive console
            (proof="console"); Operator + AM render lower-chrome settled cited
            answers (proof="answer", the default). Operator flips its columns
            (reverse) so the eye re-engages mid-trio. */}

        {/* Customer first — anchors #personas so the hero CTA lands here. The one
            interactive console on the page, so the live beat stays scarce. */}
        <PersonaSection
          persona={shipper}
          id="personas"
          tone="surface-2"
          eyebrow="For your customers"
          valueLine="The boring 80% answers itself; the contentious 20% still routes to a human who owns it."
          proof="console"
        />

        <PersonaSection
          persona={operator}
          tone="canvas"
          eyebrow="For Ryder operators"
          valueLine="A copilot scoped to your cost centers reads, summarizes, and drafts inside your workflow—you preview and approve every action."
          statStrip={{ label: "An operator's day, measured", stats: OPERATOR_STATS }}
          reverse
        />

        <PersonaSection
          persona={manager}
          tone="surface-2"
          eyebrow="For account & group managers"
          valueLine="Self-serve the value story, the at-risk read, and portfolio health from one permissioned layer—numbers an exec trusts because they cite their source."
          footer={<CarrierTeaser />}
        />

        <Agents />
        <ProductTiers />
        <ClosingCTA />
      </main>
      <Footer />
    </>
  );
}

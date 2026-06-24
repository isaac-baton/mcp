# Radius — the capability layer for freight

A vision/demo site for an **MCP server over Ryder's Radius + RyderShare**: one permissioned door that lets DTS customers, operators, and account managers — and their own AI agents — get sourced, scoped answers over the data that already runs their freight.

> **Illustrative.** The console answers are simulated; this site previews where Radius is headed, not a live product.

## What it shows

- **Pick-a-persona** value: Customer → Operator → Account Manager, each with a live-feeling, cited console demo.
- **Autonomous agents** (read-first, human-in-the-loop): Risk Radar, Exception Resolver, Account Briefing, Appointment & Dwell, Operator Comms.
- **The product, three ways in:** Ask (in-product chatbot) · Automate (MCP) · Stream (Kafka data-as-a-product).
- A signature, sourced **provenance trust beat** — every answer cites its record.

## Stack

- Vite + React + TypeScript
- Tailwind CSS v4
- Framer Motion (sleek, reduced-motion-safe animation)

## Develop

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check (tsc -b) + production build
npm run preview   # serve the production build
```

## Structure

- `src/sections/` — page sections (Hero, TheLayer, PersonaSection, Agents, ProductTiers, ClosingCTA, Nav, Footer)
- `src/components/primitives/` — shared UI + motion primitives (Reveal, ConsoleCard, FlowDiagram, AnimatedNumber, motion tokens, …)
- `src/data/personas.ts` — single source of truth for persona copy + console demos
- `public/agents/`, `public/brand/` — photography + the Ryder logo

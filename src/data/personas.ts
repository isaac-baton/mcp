// src/data/personas.ts
// Single source of truth the demo console renders from. All persona copy is
// data — relabeling or reordering a persona is a one-file change.
// Copy is verbatim (intent-preserving) from radius-website-content-draft.md §5.
// Em dashes are ALWAYS tight: word—word. Do not loosen them.

export type PersonaId = 'shipper' | 'operator' | 'manager';

/** Provenance shown beneath each answer — the non-negotiable trust mechanism. */
export interface Provenance {
  /** Human-readable record/source, e.g. "live load board", "ETA model + GPS". */
  source: string;
  /** Display timestamp, e.g. "as of 9:42a CT", "last ping 4 min ago". */
  timestamp?: string;
  /** Scope statement for the persistent chip, e.g. "scoped to your account". */
  scope?: string;
  /** Drives the non-red confidence dot; omit when not applicable. */
  confidence?: 'high' | 'medium' | 'low';
}

/** A single ask-it-anything example in the demo console. */
export interface DemoExchange {
  id: string;
  /** The pre-set question the user clicks (rendered as a mono Chip). */
  question: string;
  /** The grounded answer that types out. Plain text; bold spans via `emphasis`. */
  answer: string;
  /** Optional [start,end) index pairs to render bold within `answer`. */
  emphasis?: [number, number][];
  /** Cite line that lands AFTER the answer finishes typing. Optional for
   *  action-confirmation replies. */
  provenance?: Provenance;
  /** Marks a gated write action (operator persona). */
  gatedAction?: boolean;
  /** Optional download affordance label, e.g. "Download" (POD export). */
  downloadLabel?: string;
}

export interface OutcomeMetric {
  /** Big figure or short phrase, e.g. "4 hrs → 90 sec". */
  value: string;
  label: string;
  /** Provenance footnote rendered in mono. */
  footnote?: string;
  trend?: 'up' | 'down' | 'flat';
}

/** The permission/lock motif — what this persona can and cannot see. */
export interface PermissionScope {
  canSee: string[];
  cannotSee: string[];
}

export interface Persona {
  id: PersonaId;
  /** Segmented-control label. */
  tabLabel: string;
  /** Full name for headings. */
  displayName: string;
  /** Persona-specific section headline that cross-fades in. */
  headline: string;
  /** "Who they are" intro paragraph. */
  who: string;
  /** 4–6 ordered examples; first is auto-selected when the persona loads. */
  asks: DemoExchange[];
  outcome: OutcomeMetric;
  permissions: PermissionScope;
  /** Persistent provenance chip text shown on the console frame. */
  persistentProvenance: Provenance;
}

/** Carrier is roadmap-only — surfaced via the disabled segment. */
export interface RoadmapPersona {
  id: 'carrier';
  tabLabel: string;
  badge: string;
  headline: string;
  body: string;
}

export const personas: Persona[] = [
  // ─────────────────────────────────────────────────────────────────────
  // 5.1 — Shipper / DTS Customer
  // ─────────────────────────────────────────────────────────────────────
  {
    id: 'shipper',
    tabLabel: 'Shipper',
    displayName: 'The Shipper / DTS Customer',
    headline: 'Every freight answer in seconds—scoped to you, sourced to the record.',
    who: "You're the corporate shipper—the supply-chain leader at the company that contracts Ryder. You own performance across your DCs and lanes, and keep your operation and your customers informed. You live by four questions: Where is it? When will it arrive? Is anything wrong? What's being done?",
    asks: [
      {
        id: 'shipper-1',
        question: "What's the status of all my loads right now?",
        answer:
          '42 loads in transit. 39 on track, 3 at risk: Salina DC (ETA slipped 2h, driver in I-70 traffic), Wilsonart (dwell at pickup), Hillandale (appointment conflict). Want detail?',
        provenance: { source: 'live load board', scope: 'scoped to your account', timestamp: 'as of 9:42a CT', confidence: 'high' },
      },
      {
        id: 'shipper-2',
        question: 'When will the Salina load actually arrive, and can I trust that ETA?',
        answer:
          'Estimated 3:15p CT. Confidence medium—it has moved twice this hour on traffic. An estimate, not a confirmed appointment.',
        provenance: { source: 'ETA model + GPS', timestamp: 'last ping 4 min ago', confidence: 'medium' },
      },
      {
        id: 'shipper-3',
        question: 'Show me every load at risk for my Salina DC today—who owns it and what’s being done.',
        answer:
          '2 at risk. Load A: late pickup, your Ryder ops team rebooked the dock for 2p—no action needed. Load B: weather hold, driver re-routing, next update by noon.',
        provenance: { source: 'exception records', confidence: 'high' },
      },
      {
        id: 'shipper-4',
        question: 'Export PO-level detail and proof of delivery for last week.',
        answer:
          'Done—12 POs, signatures and timestamps included. The report your Ryder rep assembles by hand today.',
        downloadLabel: 'Download',
      },
      {
        id: 'shipper-5',
        question: 'Build my weekly performance review for my account.',
        answer:
          'Last week: 96.2% on-time, 4 missed stops (all weather), 100% POD compliance, 318 loads. Want it as a one-pager?',
        provenance: { source: "your account's records", timestamp: 'week of Jun 9', confidence: 'high' },
      },
    ],
    outcome: {
      value: '4 hrs → 90 sec',
      label: 'A multi-hour wait, now seconds.',
      footnote:
        "C.H. Robinson's published result—a proof point, not a Ryder measurement: routine requests dropped from a four-hour queue to under 90 seconds, for 5,200+ customers.",
      trend: 'down',
    },
    permissions: {
      canSee: ['Your own freight', 'Your DCs and lanes', 'Your POs and proof of delivery'],
      cannotSee: ["Anyone else's freight", 'Carrier-internal data', 'Ryder cost-center P&L'],
    },
    persistentProvenance: {
      source: 'the record',
      scope: 'Scoped to you',
      timestamp: '9:42a CT',
    },
  },

  // ─────────────────────────────────────────────────────────────────────
  // 5.2 — Ryder Operator
  // ─────────────────────────────────────────────────────────────────────
  {
    id: 'operator',
    tabLabel: 'Operator',
    displayName: 'The Ryder Operator',
    headline: 'Stop being the manual bridge between five systems.',
    who:
      "You plan loads, keep them on time, work exceptions, and close out billing—while running your cost center's P&L. Today you're the human integration layer between five systems.",
    asks: [
      {
        id: 'operator-1',
        question: 'Give me my morning exceptions briefing, ranked by severity.',
        answer:
          '7 loads need attention. Top 3: Load X, 4h late to a hard appointment; Load Y, excessive dwell, detention risk; Load Z, HOS running tight. Full list below.',
        provenance: { source: 'your cost centers', timestamp: 'as of 6:15a', confidence: 'high' },
      },
      {
        id: 'operator-2',
        question: 'Why is Load X late, and what are my options?',
        answer:
          'Root cause: 90-min dwell at pickup missed the window. Options: (1) reschedule the appointment, (2) trigger a check call, (3) reassign. Reschedule has the lowest downstream impact. Stage it?',
        provenance: { source: 'exception records + ETA model', confidence: 'high' },
      },
      {
        id: 'operator-3',
        question: 'Draft the customer status email for these three delayed loads.',
        answer:
          'Drafted—grounded in current status, with cited load numbers. Nothing sends without your approval.',
        gatedAction: true,
      },
      {
        id: 'operator-4',
        question: "How's my cost center performing this week, and what's driving inefficiency?",
        answer:
          'On-time 94%, down 2 pts. Two route types and one lane drive most of the dwell. Detail attached.',
        provenance: { source: 'cost-center analytics', timestamp: 'week of Jun 9', confidence: 'high' },
      },
      {
        id: 'operator-5',
        question: 'Request an appointment reschedule for Load X to 2p.',
        answer:
          'Staged for confirmation. Preview → Confirm → Undo for 10 minutes. Hard writes (dispatch, status update, check call) are gated the same way.',
        gatedAction: true,
      },
    ],
    outcome: {
      value: 'Hours back, every day',
      label: 'Reclaims the half-day operators lose moving information by hand.',
      footnote:
        'A multiplier on existing operator-efficiency targets, not a new number to chase.',
      trend: 'up',
    },
    permissions: {
      canSee: ['Your cost centers', 'Loads you operate', 'Exceptions and billing in scope'],
      cannotSee: ["Other operators' cost centers", "Customer-internal systems", 'Carrier-internal data'],
    },
    persistentProvenance: {
      source: 'the record',
      scope: 'Scoped to you',
      timestamp: '6:15a',
    },
  },

  // ─────────────────────────────────────────────────────────────────────
  // 5.3 — Account & Group Manager (commercial + ops leader, merged)
  // ─────────────────────────────────────────────────────────────────────
  {
    id: 'manager',
    tabLabel: 'Account & Group Manager',
    displayName: 'The Account & Group Manager',
    headline: 'Own the account end to end—the relationship and the portfolio behind it.',
    who:
      "You own the account end to end—the commercial relationship and the operational portfolio behind it. You run QBRs, defend renewals, and run a group of cost centers against service and P&L. Today you're locked out of the data and waiting on reports, so you learn what's slipping after it has already cost you.",
    asks: [
      {
        id: 'manager-1',
        question: 'Is this account at risk, and why?',
        answer:
          'Moderate risk. On-time slipped 3 pts over 6 weeks, platform logins down 40%, renewal in 90 days. Recommend a check-in.',
        provenance: { source: 'ops signals + usage + renewal timing', confidence: 'medium' },
      },
      {
        id: 'manager-2',
        question: 'Which of my cost centers are underperforming this week, and why?',
        answer:
          '3 of 11 below target. Site 204: on-time down 6 pts (dwell at two receivers). Site 118: detention exposure up 22%. Site 091: OT misses on one lane. Detail on any?',
        provenance: { source: 'portfolio analytics', timestamp: 'week of Jun 9', confidence: 'high' },
      },
      {
        id: 'manager-3',
        question: 'Build my QBR deck for Hillandale Farms.',
        answer:
          'Pulled on-time %, missed stops, POD compliance, volume, and platform usage for the quarter. Draft deck ready.',
        provenance: { source: 'account records', timestamp: 'Q2', confidence: 'high' },
        gatedAction: true,
      },
      {
        id: 'manager-4',
        question: "Where's my biggest dwell and detention exposure across all sites?",
        answer:
          'Top exposure: Site 118, $48K in detention risk this week, across two facilities. Next: Site 204. Want the facility breakdown?',
        provenance: { source: 'portfolio analytics', confidence: 'high' },
      },
      {
        id: 'manager-5',
        question: "Turn this account's usage into a value story for the renewal.",
        answer:
          'Drafted: 31 exceptions caught early, 120+ hours of status calls avoided, 96.2% on-time. Framed for the renewal.',
        provenance: { source: 'account records + usage', timestamp: 'trailing quarter', confidence: 'high' },
      },
      {
        id: 'manager-6',
        question: 'Draft my weekly business review across the group.',
        answer:
          'Drafted: service, P&L, top risks by site, and the two actions with the most upside. Review before you send.',
        gatedAction: true,
      },
    ],
    outcome: {
      value: 'Hours → minutes',
      label: 'Manual assembly to minutes—plus an at-risk and portfolio view you don’t have today.',
      footnote: 'Retention, expansion, and portfolio health in one motion.',
      trend: 'down',
    },
    permissions: {
      canSee: ['Your accounts and your portfolio of sites', 'Ops + usage signals and combined P&L', 'Renewal timing and at-risk reads'],
      cannotSee: ["Other managers' accounts or sites", 'Customer-internal systems', 'Carrier-internal data'],
    },
    persistentProvenance: {
      source: 'the record',
      scope: 'Scoped to you',
      timestamp: '5:30p CT',
    },
  },
];

export const carrierRoadmap: RoadmapPersona = {
  id: 'carrier',
  tabLabel: 'Carrier',
  badge: 'Coming',
  headline: 'Where this goes next: carriers.',
  body:
    'The same governed door could let a carrier accept a tender, post capacity, and update status on their own legs—replacing one-off EDI projects. It’s real direction, and the hardest case: a carrier owns a leg, not the whole load, so it needs field-level redaction and traversal scoping we’re still designing.',
};

export const defaultPersonaId: PersonaId = 'shipper';

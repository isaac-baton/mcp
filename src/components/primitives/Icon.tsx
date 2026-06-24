import type { CSSProperties } from 'react';

export type IconName =
  | 'gate'
  | 'person'
  | 'agent'
  | 'shieldCheck'
  | 'arrow'
  | 'database'
  | 'packet'
  | 'chat'
  | 'play'
  | 'pause'
  | 'clock'
  | 'lock'
  | 'flowNode'
  | 'alert'
  | 'wrench'
  | 'document'
  | 'calendar'
  | 'mail';

export interface IconProps {
  name: IconName;
  /** Square px size. Default 24. */
  size?: number;
  className?: string;
  style?: CSSProperties;
  /** Accessible label. When omitted, the icon is aria-hidden (decorative). */
  title?: string;
}

/**
 * Central registry for the site's line-icon set. One coherent family:
 * 1.6px stroke, round caps/joins, drawn on a 24px grid, all consuming
 * currentColor so accent red is applied only by the caller where the
 * four-role red contract allows.
 *
 * Replaces the scattered inline glyph functions in Hero/BigIdea.
 */
export default function Icon({ name, size = 24, className, style, title }: IconProps) {
  const a11y = title
    ? { role: 'img' as const, 'aria-label': title }
    : { 'aria-hidden': true };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      style={style}
      {...a11y}
    >
      {title ? <title>{title}</title> : null}
      {PATHS[name]}
    </svg>
  );
}

const S = { stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

const PATHS: Record<IconName, React.ReactNode> = {
  // Doorway / gateway.
  gate: (
    <>
      <path d="M5.5 20V7.6a1.5 1.5 0 0 1 .83-1.34l5.25-2.62a1.5 1.5 0 0 1 1.34 0l5.25 2.62A1.5 1.5 0 0 1 18.5 7.6V20" {...S} />
      <path d="M3.5 20h17" {...S} />
      <path d="M9.75 20v-4.5a2.25 2.25 0 0 1 4.5 0V20" {...S} />
    </>
  ),
  // Person.
  person: (
    <>
      <circle cx="12" cy="8" r="3.25" {...S} />
      <path d="M5 19.5a7 7 0 0 1 14 0" {...S} />
    </>
  ),
  // AI agent / bot.
  agent: (
    <>
      <rect x="4.5" y="8" width="15" height="11" rx="3" {...S} />
      <path d="M12 8V4.5" {...S} />
      <circle cx="12" cy="3.25" r="1.4" {...S} />
      <circle cx="9.25" cy="13" r="1.15" fill="currentColor" stroke="none" />
      <circle cx="14.75" cy="13" r="1.15" fill="currentColor" stroke="none" />
    </>
  ),
  // Shield with check — the permission / cite-check trust beat.
  shieldCheck: (
    <>
      <path d="M12 2.5 4 5.5v6c0 5 3.4 8.4 8 10 4.6-1.6 8-5 8-10v-6L12 2.5Z" {...S} />
      <path d="m8.5 12 2.4 2.4 4.6-4.8" {...S} />
    </>
  ),
  // Arrow.
  arrow: <path d="M4 12h13M12 6.5 17.5 12 12 17.5" {...S} />,
  // Stacked cylinders — Radius / RyderShare on Anton.
  database: (
    <>
      <ellipse cx="12" cy="6" rx="6.5" ry="2.6" {...S} />
      <path d="M5.5 6v6c0 1.44 2.91 2.6 6.5 2.6s6.5-1.16 6.5-2.6V6" {...S} />
      <path d="M5.5 12v6c0 1.44 2.91 2.6 6.5 2.6s6.5-1.16 6.5-2.6v-6" {...S} />
    </>
  ),
  // A data request in motion — small rounded square.
  packet: <rect x="6.5" y="6.5" width="11" height="11" rx="3" {...S} />,
  // Speech bubble — Ask (the in-product conversational assistant).
  chat: (
    <>
      <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H9l-4 3.5V16H6.5A2.5 2.5 0 0 1 4 13.5v-7Z" {...S} />
      <path d="M8.5 8.75h7M8.5 11.75h4.5" {...S} />
    </>
  ),
  // Play — start agent auto-advance.
  play: <path d="M7 5.5v13l11-6.5L7 5.5Z" {...S} fill="currentColor" />,
  // Pause — stop agent auto-advance.
  pause: (
    <>
      <rect x="6.5" y="5" width="3.2" height="14" rx="1" {...S} fill="currentColor" stroke="none" />
      <rect x="14.3" y="5" width="3.2" height="14" rx="1" {...S} fill="currentColor" stroke="none" />
    </>
  ),
  // Clock — the "in seconds" beat.
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" {...S} />
      <path d="M12 7.5V12l3 2" {...S} />
    </>
  ),
  // Lock.
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2" {...S} />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" {...S} />
    </>
  ),
  // Network / flow node.
  flowNode: (
    <>
      <circle cx="6" cy="12" r="2.5" {...S} />
      <circle cx="18" cy="6" r="2.5" {...S} />
      <circle cx="18" cy="18" r="2.5" {...S} />
      <path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6" {...S} />
    </>
  ),
  // Alert triangle — Risk Radar (an ETA slips / a ping goes stale).
  alert: (
    <>
      <path d="M12 4 2.8 19.5h18.4L12 4Z" {...S} />
      <path d="M12 10v4" {...S} />
      <circle cx="12" cy="17" r="0.5" fill="currentColor" stroke="currentColor" strokeWidth={1.2} />
    </>
  ),
  // Wrench — Exception Resolver (find the root cause, fix it).
  wrench: (
    <path
      d="M15.5 4.5a4.5 4.5 0 0 0-5.9 5.6l-5.4 5.4a1.8 1.8 0 0 0 2.5 2.5l5.4-5.4a4.5 4.5 0 0 0 5.6-5.9l-2.6 2.6-2.3-.3-.3-2.3 2.6-2.6Z"
      {...S}
    />
  ),
  // Document — Account Briefing (QBR / recap).
  document: (
    <>
      <path d="M6 3h7l5 5v13H6V3Z" {...S} />
      <path d="M13 3v5h5" {...S} />
      <path d="M9 13h6M9 16.5h6" {...S} />
    </>
  ),
  // Calendar — Appointment & Dwell (reschedule, dwell windows).
  calendar: (
    <>
      <rect x="4" y="5.5" width="16" height="14" rx="2" {...S} />
      <path d="M4 9.5h16M8 3.5v4M16 3.5v4" {...S} />
    </>
  ),
  // Mail — Operator Comms (inbound email / Teams reply).
  mail: (
    <>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" {...S} />
      <path d="m4.5 7 7.5 5.5L19.5 7" {...S} />
    </>
  ),
};

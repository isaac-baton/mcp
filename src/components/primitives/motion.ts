import type { Transition } from 'framer-motion';

/* =========================================================================
   Shared motion contracts — single source of truth for curves + springs.
   Every primitive and section imports from here so the canonical easing and
   spring physics are defined ONCE (previously [0.22,1,0.36,1] was hand-copied
   across 6+ files). Mirror of the CSS tokens in index.css:
     EASE_OUT  -> --ease-out   cubic-bezier(0.22, 1, 0.36, 1)
     EASE_EMPH -> --ease-emph  cubic-bezier(0.16, 1, 0.3, 1)
   Springs have no CSS equivalent — framer reads these objects directly.
   ========================================================================= */

/** Canonical entrance easing (matches --ease-out). */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/** Emphasised / expo-out easing (matches --ease-emph). Used by count-ups. */
export const EASE_EMPH = [0.16, 1, 0.3, 1] as const;

/** Entrance spring — for reveals, hero settle, card stage. Calm, settles fast. */
export const SPRING_SOFT: Transition = {
  type: 'spring',
  stiffness: 120,
  damping: 18,
  mass: 0.9,
};

/** Hover / press spring — snappy, tactile. For Card/Button/Chip micro-moves. */
export const SPRING_SNAP: Transition = {
  type: 'spring',
  stiffness: 420,
  damping: 32,
  mass: 0.6,
};

/**
 * Signature "marquee" spring — softer + slower-settling than SPRING_SOFT.
 * RESERVED for the page's two big moments so they share one distinctive hand:
 * the hero console settle and the Agents dark-stage entrance. Do not use for
 * ordinary scroll reveals (that is SPRING_SOFT's job).
 */
export const SPRING_HERO: Transition = {
  type: 'spring',
  stiffness: 90,
  damping: 20,
  mass: 1,
};

/**
 * The single shared whileInView trigger window for the whole site. Previously
 * `{ once, amount, margin:'…-10%…' }` was hand-copied across 4+ files; routing
 * every reveal through this constant is what makes the "one consistent scroll
 * cadence" motion-identity claim true in code. Unified to -12% for a slightly
 * later, more deliberate trigger.
 *
 * NOTE: `amount` here is the default; primitives that expose an `amount` prop may
 * override it while still inheriting `once` + `margin` from the spread.
 */
export const REVEAL_VIEWPORT = {
  once: true,
  amount: 0.2,
  margin: '0px 0px -12% 0px',
} as const;

/**
 * The one parallax amplitude every drifting centerpiece uses (±px). One number
 * page-wide is what makes the motion read "designed," not "decorated." The hero
 * console is the documented exception (it sits at scroll 0 — see Hero.tsx).
 */
export const PARALLAX_AMP = 14;

/** Duration tokens (seconds, for framer) mirroring the CSS ms tokens. */
export const DUR = {
  fast: 0.16,
  base: 0.24,
  slow: 0.38,
  reveal: 0.56,
} as const;

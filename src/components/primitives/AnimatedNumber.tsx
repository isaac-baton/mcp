import { useEffect, useRef, useState } from 'react';
import { animate, useReducedMotion } from 'framer-motion';
import { EASE_EMPH } from './motion';

export interface AnimatedNumberProps {
  /** Target value to count up to. */
  value: number;
  /** Format the in-flight number (e.g. round, locale). Default Math.round. */
  format?: (n: number) => string;
  /** Appended after the formatted number (e.g. "%"). */
  suffix?: string;
  /** Prepended before the formatted number (e.g. "$"). */
  prefix?: string;
  /** Count-up duration in seconds. Default 1.1. */
  duration?: number;
  /** Start value. Default 0. */
  start?: number;
  /** Extra delay (s) before the count-up begins once in view. Default 0.
   *  Use to stagger sibling figures into a "tallying" sequence. */
  delay?: number;
  /**
   * Controlled-play override. When provided (true|false) the count-up fires on
   * `play === true` and IGNORES the internal observer — let a parent (e.g. the
   * RevealGroup wrapping the stat row) gate the start so the figure tallies
   * AFTER it visually lands ("lands, then comes alive"). When undefined, the
   * component self-observes as before (back-compat). Reduced motion still
   * renders the final value instantly regardless of `play`.
   */
  play?: boolean;
  className?: string;
}

/**
 * Reusable once-per-mount in-view hook. Attach the returned ref to an element;
 * `inView` flips true the first time it crosses the threshold and stays true.
 * Centralised so count-ups (and any future in-view gating) share one observer
 * pattern. Returns inView=true immediately under reduced motion.
 */
export function useInViewOnce<T extends Element = HTMLElement>(threshold = 0.4) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  const firedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !firedRef.current) {
            firedRef.current = true;
            setInView(true);
            obs.disconnect();
            return;
          }
        }
      },
      { threshold },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);

  return { ref, inView } as const;
}

/**
 * Count-up figure that fires ONCE on scroll-into-view. Uses framer-motion's
 * imperative animate() driving a string state so digits render with the .tnum
 * class (no jitter). Under prefers-reduced-motion it renders the final value
 * instantly with no animation. Easing is the shared EASE_EMPH (expo-out).
 */
export default function AnimatedNumber({
  value,
  format = (n) => String(Math.round(n)),
  suffix = '',
  prefix = '',
  duration = 1.1,
  start = 0,
  delay = 0,
  play,
  className = '',
}: AnimatedNumberProps) {
  const reduce = useReducedMotion();
  // Controlled mode (play provided) bypasses the internal observer entirely so
  // the count is choreographed to its reveal rather than its own threshold.
  const controlled = play !== undefined;
  const { ref, inView } = useInViewOnce<HTMLSpanElement>(0.4);
  const armed = controlled ? play === true : inView;
  const [display, setDisplay] = useState(() => format(reduce ? value : start));
  const firedRef = useRef(false);

  useEffect(() => {
    if (reduce) return;
    if (!armed || firedRef.current) return;
    firedRef.current = true;
    const controls = animate(start, value, {
      duration,
      delay,
      ease: EASE_EMPH,
      onUpdate: (latest) => setDisplay(format(latest)),
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce, armed, value, start, duration, delay]);

  const shown = reduce ? format(value) : display;

  return (
    <span ref={ref} className={`tnum ${className}`.trim()}>
      {prefix}
      {shown}
      {suffix}
    </span>
  );
}

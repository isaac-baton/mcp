import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/* =========================================================================
   useTypewriterCycle — the engine behind the signature hero "live console".

   Drives a calm, self-running loop over a list of {question, answer} steps:

     qType  → type the question char-by-char (caret in ask-bar)
     beat   → short hand-off pause (caret fades)
     think  → thinking pulse
     aType  → type the answer char-by-char (caret in answer bubble)
     pause  → deliberate settle pause
     cite   → trust beat slides in (cite visible)
     hold   → settled answer held so it can be read
     exit   → answer crossfades out, advance to next step (wraps forever)

   Design contracts the hero relies on:
   - ONE useRef-tracked timer chain (NOT setInterval-per-phase). All pending
     timers live in `timers.current` and are cleared on every transition + on
     unmount, so the loop never double-fires or leaks.
   - Per-char typing is capped: each phase's total type time is clamped to its
     budget regardless of string length (a long question never runs long).
   - PAUSE-ON-INTERACT: `pause()` freezes the chain (clears the *next* timer);
     `resume()` re-arms from wherever it stopped. Cheap, premium.
   - REDUCED MOTION: when useReducedMotion() is true the hook pins to index 0,
     phase 'hold', both strings fully typed, cite visible, caret off, and NEVER
     advances. Exactly the "one settled answer" path the direction requires.

   The hook is presentation-agnostic: it returns the current strings, phase,
   caret target, and booleans. The hero component owns all the JSX/markup.
   ========================================================================= */

export interface TypewriterCycleStep {
  /** Stable id (e.g. the ask id) — used by the caller for AnimatePresence keys. */
  id: string;
  question: string;
  answer: string;
}

export type TypewriterPhase =
  | 'qType'
  | 'beat'
  | 'think'
  | 'aType'
  | 'pause'
  | 'cite'
  | 'hold'
  | 'exit';

export interface TypewriterCycleState {
  /** Index into the steps array for the step currently on screen. */
  index: number;
  /** The full step object currently on screen. */
  step: TypewriterCycleStep;
  /** Current phase of the loop. */
  phase: TypewriterPhase;
  /** Question text typed SO FAR (full string once qType completes). */
  typedQuestion: string;
  /** Answer text typed SO FAR (empty until aType, full after). */
  typedAnswer: string;
  /** Where the shared caret currently lives. 'none' = caret hidden/fading. */
  caret: 'question' | 'answer' | 'none';
  /** True during the 'think' phase (drives the thinking pulse). */
  thinking: boolean;
  /** True once the cite trust-beat should be shown (cite..hold..exit). */
  citeVisible: boolean;
  /** True when the answer bubble should be crossfading out ('exit'). */
  exiting: boolean;
  /** True under prefers-reduced-motion (one settled answer, no loop). */
  reduced: boolean;
}

export interface TypewriterCycleOptions {
  /** Per-char typing speed (ms). Default 18. Total type time is still capped. */
  msPerChar?: number;
  /** Phase budgets in MILLISECONDS. Sensible defaults match the hero spec. */
  timing?: Partial<{
    /** Max total time for question typing (capped). Default 800. */
    qType: number;
    /** Hand-off pause after question typed. Default 220. */
    beat: number;
    /** Thinking pulse. Default 600. */
    think: number;
    /** Max total time for answer typing (capped). Default 1800. */
    aType: number;
    /** Deliberate settle pause before the cite. Default 300. */
    pause: number;
    /** Cite slide-in beat. Default 240. */
    cite: number;
    /** Hold the settled answer so it can be read. Default 2600. */
    hold: number;
    /** Answer crossfade-out before advancing. Default 160. */
    exit: number;
  }>;
}

const DEFAULT_TIMING = {
  qType: 800,
  beat: 220,
  think: 600,
  aType: 1800,
  pause: 300,
  cite: 240,
  hold: 2600,
  exit: 160,
} as const;

/**
 * Compute the effective characters-per-frame so a string of `len` chars finishes
 * within `budgetMs` at the requested `msPerChar`. Short strings type at the
 * natural rate; long strings speed up so the phase never overruns its budget.
 */
function typeSchedule(len: number, msPerChar: number, budgetMs: number) {
  if (len <= 0) return { stepMs: msPerChar, charsPerStep: 1 };
  const naturalMs = len * msPerChar;
  if (naturalMs <= budgetMs) return { stepMs: msPerChar, charsPerStep: 1 };
  // Need to finish in budget: bump chars-per-step, keep a steady frame cadence.
  const charsPerStep = Math.ceil(naturalMs / budgetMs);
  const steps = Math.ceil(len / charsPerStep);
  return { stepMs: Math.max(16, budgetMs / steps), charsPerStep };
}

export function useTypewriterCycle(
  steps: TypewriterCycleStep[],
  options: TypewriterCycleOptions = {},
): TypewriterCycleState & {
  /** True while the loop is frozen by pause() (drives the Pause/Resume label). */
  paused: boolean;
  pause: () => void;
  resume: () => void;
  /** Jump to a step and play forward (click-to-jump on the progress dots). */
  goTo: (i: number) => void;
} {
  const reduce = useReducedMotion() ?? false;
  const msPerChar = options.msPerChar ?? 18;
  const timing = { ...DEFAULT_TIMING, ...(options.timing ?? {}) };

  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<TypewriterPhase>('qType');
  const [typedQuestion, setTypedQuestion] = useState('');
  const [typedAnswer, setTypedAnswer] = useState('');
  // Mirror of pausedRef as state so the consumer can label a Pause/Resume
  // control and the progress dots can read "is the loop frozen" reactively.
  const [isPaused, setIsPaused] = useState(false);

  // One ref-tracked timer set: every pending timeout/interval lives here so a
  // single clearAll() drains them on each transition / pause / unmount.
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const pausedRef = useRef(false);
  // Holds the active effect's runStep so goTo() can restart the chain at a chosen
  // index from outside the effect closure (the effect re-runs only on stable
  // deps, so the stored closure stays valid for the component's life).
  const runStepRef = useRef<((i: number) => void) | null>(null);
  // A self-rescheduling "resume hook": pause() stores the closure that would run
  // next; resume() invokes it. Keeps the chain a single source of progression.
  const resumeRef = useRef<(() => void) | null>(null);

  const clearAll = useCallback(() => {
    for (const t of timers.current) clearTimeout(t);
    timers.current = [];
  }, []);

  // Holds the live `after` so the paused branch can re-schedule via the current
  // instance instead of closing over `after` before it is declared (avoids the
  // use-before-declare smell react-hooks flags).
  const afterRef = useRef<(ms: number, fn: () => void) => void>(() => {});

  const after = useCallback(
    (ms: number, fn: () => void) => {
      if (pausedRef.current) {
        resumeRef.current = () => afterRef.current(ms, fn);
        return;
      }
      const id = setTimeout(() => {
        timers.current = timers.current.filter((t) => t !== id);
        fn();
      }, ms);
      timers.current.push(id);
    },
    [],
  );
  afterRef.current = after;

  const stepsKey = steps.map((s) => s.id).join('|');

  useEffect(() => {
    clearAll();
    resumeRef.current = null;

    if (steps.length === 0) return;

    // ---- Reduced motion: pin to a single settled answer, never advance. ----
    // The settled values are derived during render (see below) rather than
    // written here, so this branch only needs to make sure the timer chain
    // never arms. (Avoids a setState cascade in the effect body on mount.)
    if (reduce) return;

    let cancelled = false;

    const runStep = (i: number) => {
      if (cancelled) return;
      const s = steps[i];
      setIndex(i);
      setTypedQuestion('');
      setTypedAnswer('');
      setPhase('qType');

      // --- qType: type the question char-by-char ---
      const qPlan = typeSchedule(s.question.length, msPerChar, timing.qType);
      let qPos = 0;
      const typeQuestion = () => {
        if (cancelled) return;
        qPos = Math.min(s.question.length, qPos + qPlan.charsPerStep);
        setTypedQuestion(s.question.slice(0, qPos));
        if (qPos < s.question.length) {
          after(qPlan.stepMs, typeQuestion);
        } else {
          // --- beat: caret fades, hand off to thinking ---
          setPhase('beat');
          after(timing.beat, () => {
            if (cancelled) return;
            // --- think: pulse ---
            setPhase('think');
            after(timing.think, () => {
              if (cancelled) return;
              // --- aType: type the answer ---
              setPhase('aType');
              const aPlan = typeSchedule(s.answer.length, msPerChar, timing.aType);
              let aPos = 0;
              const typeAnswer = () => {
                if (cancelled) return;
                aPos = Math.min(s.answer.length, aPos + aPlan.charsPerStep);
                setTypedAnswer(s.answer.slice(0, aPos));
                if (aPos < s.answer.length) {
                  after(aPlan.stepMs, typeAnswer);
                } else {
                  // --- pause: deliberate settle ---
                  setPhase('pause');
                  after(timing.pause, () => {
                    if (cancelled) return;
                    // --- cite: trust beat slides in ---
                    setPhase('cite');
                    after(timing.cite, () => {
                      if (cancelled) return;
                      // --- hold: read the settled answer ---
                      setPhase('hold');
                      after(timing.hold, () => {
                        if (cancelled) return;
                        // --- exit: crossfade out, advance ---
                        setPhase('exit');
                        after(timing.exit, () => {
                          if (cancelled) return;
                          runStep((i + 1) % steps.length);
                        });
                      });
                    });
                  });
                }
              };
              after(aPlan.stepMs, typeAnswer);
            });
          });
        }
      };
      after(qPlan.stepMs, typeQuestion);
    };

    runStepRef.current = runStep;
    runStep(0);

    return () => {
      cancelled = true;
      runStepRef.current = null;
      clearAll();
      resumeRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce, stepsKey]);

  const pause = useCallback(() => {
    if (reduce || pausedRef.current) return;
    pausedRef.current = true;
    setIsPaused(true);
    clearAll();
  }, [reduce, clearAll]);

  const resume = useCallback(() => {
    if (reduce || !pausedRef.current) return;
    pausedRef.current = false;
    setIsPaused(false);
    const next = resumeRef.current;
    resumeRef.current = null;
    if (next) next();
  }, [reduce]);

  /**
   * Jump the loop to a chosen step and play forward from there (click-to-jump on
   * the progress dots). Drains any pending timers + any stored resume hook, then
   * restarts the chain at `i`. If the loop was paused, jumping resumes it. No-op
   * under reduced motion (single settled answer, no loop). */
  const goTo = useCallback(
    (i: number) => {
      if (reduce || steps.length === 0) return;
      const target = ((i % steps.length) + steps.length) % steps.length;
      clearAll();
      resumeRef.current = null;
      pausedRef.current = false;
      setIsPaused(false);
      runStepRef.current?.(target);
    },
    [reduce, steps.length, clearAll],
  );

  // ---- Reduced motion: derive the one settled answer at render time. ----
  // Pin to index 0, phase 'hold', both strings fully typed, cite visible, caret
  // off, never advancing — without writing any of it to state in the effect.
  const reducedStep = steps[0];
  const outIndex = reduce ? 0 : index;
  const outPhase: TypewriterPhase = reduce ? 'hold' : phase;
  const outStep = reduce ? (reducedStep ?? steps[index] ?? steps[0]) : (steps[index] ?? steps[0]);
  const outTypedQuestion = reduce ? (reducedStep?.question ?? '') : typedQuestion;
  const outTypedAnswer = reduce ? (reducedStep?.answer ?? '') : typedAnswer;

  // Derive the presentational booleans from the (resolved) phase.
  const thinking = outPhase === 'think';
  const citeVisible = outPhase === 'cite' || outPhase === 'hold' || outPhase === 'exit';
  const exiting = outPhase === 'exit';

  let caret: TypewriterCycleState['caret'] = 'none';
  if (!reduce) {
    if (outPhase === 'qType') caret = 'question';
    else if (outPhase === 'aType') caret = 'answer';
  }

  return {
    index: outIndex,
    step: outStep,
    phase: outPhase,
    typedQuestion: outTypedQuestion,
    typedAnswer: outTypedAnswer,
    caret,
    thinking,
    citeVisible,
    exiting,
    reduced: reduce,
    paused: isPaused,
    pause,
    resume,
    goTo,
  };
}

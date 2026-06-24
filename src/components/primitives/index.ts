// Barrel export for all shared primitives.
// Section builders import from '@/components/primitives' (or a relative path).
export { default as Section } from './Section';
export type { SectionProps } from './Section';

export { default as Container } from './Container';
export type { ContainerProps } from './Container';

export { default as Eyebrow } from './Eyebrow';
export type { EyebrowProps } from './Eyebrow';

export { default as Button } from './Button';
export type { ButtonProps } from './Button';

export { default as Chip } from './Chip';
export type { ChipProps } from './Chip';

export { default as Badge } from './Badge';
export type { BadgeProps } from './Badge';

export { default as ProvenanceLine } from './ProvenanceLine';
export type { ProvenanceLineProps } from './ProvenanceLine';

export { default as SegmentedControl } from './SegmentedControl';
export type { SegmentedControlProps, Segment, SegmentId } from './SegmentedControl';

export { default as LockMotif } from './LockMotif';
export type { LockMotifProps } from './LockMotif';

export { default as MetricStat } from './MetricStat';
export type { MetricStatProps } from './MetricStat';

export { default as ConsoleCard } from './ConsoleCard';
export type { ConsoleCardProps } from './ConsoleCard';

/* ---- Motion + visual primitives (framer-motion) ---- */

export { default as Reveal } from './Reveal';
export type { RevealProps } from './Reveal';

export { RevealGroup, RevealItem } from './RevealGroup';
export type { RevealGroupProps, RevealItemProps } from './RevealGroup';

export { default as AnimatedNumber, useInViewOnce } from './AnimatedNumber';
export type { AnimatedNumberProps } from './AnimatedNumber';

/* Shared motion contracts — curves + spring physics, single source. */
export {
  EASE_OUT,
  EASE_EMPH,
  SPRING_SOFT,
  SPRING_SNAP,
  SPRING_HERO,
  REVEAL_VIEWPORT,
  PARALLAX_AMP,
  DUR,
} from './motion';

export { useTypewriterCycle } from './useTypewriterCycle';
export type {
  TypewriterCycleStep,
  TypewriterPhase,
  TypewriterCycleState,
  TypewriterCycleOptions,
} from './useTypewriterCycle';

export { default as Icon } from './Icon';
export type { IconProps, IconName } from './Icon';

export { default as Card } from './Card';
export type { CardProps } from './Card';

export { default as AmbientMesh } from './AmbientMesh';
export type { AmbientMeshProps } from './AmbientMesh';

export { default as StatStrip } from './StatStrip';
export type { StatStripProps, StatStripStat } from './StatStrip';

export { default as FlowDiagram } from './FlowDiagram';
export type {
  FlowDiagramProps,
  FlowSource,
  FlowConsumer,
  FlowGate,
} from './FlowDiagram';

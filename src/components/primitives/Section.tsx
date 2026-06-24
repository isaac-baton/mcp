import type { ReactNode } from 'react';

export interface SectionProps {
  id?: string;
  /** Background tone. Alternate to separate sections without borders. */
  tone?: 'canvas' | 'surface' | 'surface-2';
  /** 'default' = 96/48px vertical rhythm; 'tight' halves it. */
  spacing?: 'default' | 'tight';
  children: ReactNode;
  className?: string;
}

const TONE_BG: Record<NonNullable<SectionProps['tone']>, string> = {
  canvas: 'var(--color-canvas)',
  surface: 'var(--color-surface)',
  'surface-2': 'var(--color-surface-2)',
};

/**
 * Vertical-rhythm section wrapper with a background per tone. Padding is
 * 96px desktop / 48px mobile (default) via the responsive .rds-section class
 * defined alongside. Render an <Eyebrow> as the first child inside the
 * section's Container (not via a Section prop) so it aligns to the same gutter
 * and reading measure as the headline below it.
 */
export default function Section({
  id,
  tone = 'canvas',
  spacing = 'default',
  children,
  className = '',
  ...rest
}: SectionProps) {
  return (
    <section
      id={id}
      className={`rds-section ${spacing === 'tight' ? 'rds-section--tight' : ''} ${className}`}
      style={{ background: TONE_BG[tone] }}
      {...rest}
    >
      {children}
    </section>
  );
}

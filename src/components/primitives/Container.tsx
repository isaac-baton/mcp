import type { ReactNode } from 'react';

export interface ContainerProps {
  /** Max width preset. Default 'max' (1200px). */
  width?: 'max' | 'prose' | 'console';
  children: ReactNode;
  className?: string;
}

const MAX: Record<NonNullable<ContainerProps['width']>, string> = {
  max: 'var(--container-max)',
  prose: 'var(--container-prose)',
  console: 'var(--container-console)',
};

/**
 * Centers content, applies the --container-pad horizontal gutter and the
 * chosen max-width. Use width="prose" for long-form copy (720px measure).
 */
export default function Container({ width = 'max', children, className = '', ...rest }: ContainerProps) {
  return (
    <div
      className={`mx-auto w-full ${className}`}
      style={{ maxWidth: MAX[width], paddingInline: 'var(--container-pad)' }}
      {...rest}
    >
      {children}
    </div>
  );
}

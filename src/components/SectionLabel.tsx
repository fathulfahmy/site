import type { ElementType, ReactNode } from 'react'

import { cn } from '@/lib/cn'

export interface SectionLabelProps {
  /** Optional catalogue numeral shown before the label, e.g. "01". */
  index?: string
  children: ReactNode
  /** Heading element to render; defaults to h2 so section hierarchy stays ordered. */
  as?: ElementType
  id?: string
  className?: string
}

/**
 * Mono uppercase section label for the editorial grid. Sticky on desktop
 * (lg+) when placed in a grid cell (cols 1–3) beside the section content.
 */
export function SectionLabel({
  index,
  children,
  as: Tag = 'h2',
  id,
  className,
}: SectionLabelProps) {
  return (
    <Tag
      id={id}
      className={cn(
        'flex items-baseline gap-2.5 font-mono text-mono font-semibold text-muted uppercase lg:sticky lg:top-24 lg:self-start',
        className,
      )}
    >
      {index ? <span className="text-accent-text tabular-nums">{index}</span> : null}
      <span>{children}</span>
    </Tag>
  )
}

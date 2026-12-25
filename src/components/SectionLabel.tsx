import type { ElementType, ReactNode } from 'react'

import { cn } from '@/lib/cn'

export interface SectionLabelProps {
  /** Optional numeral kept for compatibility; visually de-emphasised. */
  index?: string
  children: ReactNode
  /** Heading element to render; defaults to h2 so section hierarchy stays ordered. */
  as?: ElementType
  id?: string
  className?: string
}

/** Simple bold sans section heading. */
export function SectionLabel({ children, as: Tag = 'h2', id, className }: SectionLabelProps) {
  return (
    <Tag id={id} className={cn('text-h2 font-semibold text-text', className)}>
      {children}
    </Tag>
  )
}

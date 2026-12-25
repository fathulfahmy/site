import type { ElementType, ReactNode } from 'react'

import { cn } from '@/lib/cn'

export interface SectionLabelProps {
  index?: string
  children: ReactNode

  as?: ElementType
  id?: string
  className?: string
}

export function SectionLabel({ children, as: Tag = 'h2', id, className }: SectionLabelProps) {
  return (
    <Tag id={id} className={cn('text-h2 font-semibold text-text', className)}>
      {children}
    </Tag>
  )
}

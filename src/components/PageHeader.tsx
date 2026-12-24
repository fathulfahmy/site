import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

import { Container } from './layout'

export interface PageHeaderProps {
  /** Mono eyebrow, e.g. "Work / Index" or "About". */
  eyebrow: ReactNode
  /** The page's single <h1> content. Wrap an italic word in <em>. */
  title: ReactNode
  /** Optional one-line lede below the title. */
  lede?: ReactNode
  /** Optional extra content below the lede (e.g. meta row). */
  children?: ReactNode
  className?: string
}

/**
 * Consistent inner-page header block: mono eyebrow → display H1 → lede.
 * Renders its own <header> + Container with a full-bleed hairline rule.
 * Not intended for Home (the splash uses its own oversized composition).
 */
export function PageHeader({ eyebrow, title, lede, children, className }: PageHeaderProps) {
  return (
    <header className={cn('border-b border-border', className)}>
      <Container className="pt-10 pb-12 md:pt-14 md:pb-16 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 gap-x-8 gap-y-5 lg:grid-cols-12">
          <p className="font-mono text-mono font-semibold text-muted uppercase lg:col-span-3 lg:pt-3">
            {eyebrow}
          </p>
          <div className="lg:col-span-9">
            <h1 className="font-serif text-h1 text-text">{title}</h1>
            {lede ? <p className="mt-5 max-w-[48ch] text-lede text-muted">{lede}</p> : null}
            {children ? <div className="mt-7">{children}</div> : null}
          </div>
        </div>
      </Container>
    </header>
  )
}

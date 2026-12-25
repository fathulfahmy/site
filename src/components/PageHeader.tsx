import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

import { Container } from './layout'

export interface PageHeaderProps {
  /** Small label above the heading, e.g. "Portfolio". */
  eyebrow: ReactNode
  /** The page's single <h1> content. */
  title: ReactNode
  /** Optional one-line lede below the title. */
  lede?: ReactNode
  /** Optional extra content below the lede (e.g. meta row). */
  children?: ReactNode
  className?: string
}

/**
 * Consistent inner-page header: small muted eyebrow → bold sans H1 → lede.
 * Left aligned, generous whitespace, simple Airbnb Newsroom rhythm.
 */
export function PageHeader({ eyebrow, title, lede, children, className }: PageHeaderProps) {
  return (
    <header className={cn('border-b border-border', className)}>
      <Container className="pt-12 pb-12 md:pt-18 md:pb-16 lg:pt-22 lg:pb-20">
        <p className="text-sm font-semibold text-muted">{eyebrow}</p>
        <h1 className="mt-4 max-w-[18ch] text-h1 font-semibold text-text">{title}</h1>
        {lede ? <p className="mt-5 max-w-[52ch] text-lede text-muted">{lede}</p> : null}
        {children ? <div className="mt-7">{children}</div> : null}
      </Container>
    </header>
  )
}

import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

import { Container } from './layout'

export interface PageHeaderProps {
  title: ReactNode

  lede?: ReactNode

  children?: ReactNode
  className?: string
}

export function PageHeader({ title, lede, children, className }: PageHeaderProps) {
  return (
    <header className={cn('border-b border-border', className)}>
      <Container className="pt-12 pb-10 md:pt-16 md:pb-14 lg:pt-20 lg:pb-16">
        <h1 className="max-w-[18ch] text-h1 font-medium text-text">{title}</h1>
        {lede ? <p className="mt-4 max-w-[60ch] text-lede text-muted">{lede}</p> : null}
        {children ? <div className="mt-6">{children}</div> : null}
      </Container>
    </header>
  )
}

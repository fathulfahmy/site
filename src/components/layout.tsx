import type { ComponentPropsWithoutRef } from 'react'

import { cn } from '@/lib/cn'

/**
 * Content column: ~72rem max width, gutters 20px mobile / 32px tablet / 48px
 * desktop (spec §5.4).
 */
export function Container({ className, ...props }: ComponentPropsWithoutRef<'div'>) {
  return (
    <div className={cn('mx-auto w-full max-w-site px-5 sm:px-8 lg:px-12', className)} {...props} />
  )
}

/**
 * Vertical section rhythm: 72px mobile / 104px tablet / 144px desktop.
 * Renders a plain <section>; override padding via className when needed.
 */
export function Section({ className, ...props }: ComponentPropsWithoutRef<'section'>) {
  return <section className={cn('py-18 md:py-26 lg:py-36', className)} {...props} />
}

/**
 * Editorial 12-column grid (spec §5.1 #3). Pair with SectionLabel in
 * `lg:col-span-3` and content in `lg:col-span-9`.
 */
export function EditorialGrid({ className, ...props }: ComponentPropsWithoutRef<'div'>) {
  return (
    <div className={cn('grid grid-cols-1 gap-x-8 gap-y-8 lg:grid-cols-12', className)} {...props} />
  )
}

import type { ComponentPropsWithoutRef } from 'react'

import { cn } from '@/lib/cn'

export function Container({ className, ...props }: ComponentPropsWithoutRef<'div'>) {
  return (
    <div className={cn('mx-auto w-full max-w-site px-5 sm:px-8 lg:px-12', className)} {...props} />
  )
}

export function Section({ className, ...props }: ComponentPropsWithoutRef<'section'>) {
  return (
    <section className={cn('py-section md:py-section-md lg:py-section-lg', className)} {...props} />
  )
}

export function EditorialGrid({ className, ...props }: ComponentPropsWithoutRef<'div'>) {
  return (
    <div className={cn('grid grid-cols-1 gap-x-8 gap-y-8 lg:grid-cols-12', className)} {...props} />
  )
}

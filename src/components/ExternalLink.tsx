import type { AnchorHTMLAttributes, ReactNode } from 'react'

import { cn } from '@/lib/cn'
import { type ButtonSize, type ButtonVariant, buttonStyles, inlineLinkStyles } from '@/lib/styles'

import { ArrowUpRightIcon } from './icons'

export interface ExternalLinkProps extends Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  'href' | 'target' | 'rel' | 'children'
> {
  href: string
  children: ReactNode

  variant?: ButtonVariant | 'inline'

  size?: ButtonSize

  icon?: boolean

  cue?: boolean

  nudge?: boolean
}

export function ExternalLink({
  href,
  children,
  variant = 'inline',
  size = 'md',
  icon = true,
  cue = true,
  nudge = true,
  className,
  ...props
}: ExternalLinkProps) {
  const isButton = variant !== 'inline'
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(isButton ? buttonStyles({ variant, size }) : inlineLinkStyles, className)}
      {...props}
    >
      <span>{children}</span>
      {icon ? (
        <ArrowUpRightIcon
          className={cn('shrink-0 text-[0.95em]', nudge && 'arrow-nudge-external')}
        />
      ) : null}
      {cue ? <span className="sr-only"> (opens in new tab)</span> : null}
    </a>
  )
}

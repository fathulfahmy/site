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
  /**
   * Pill button style (`primary` | `secondary` | `ghost`) or the default
   * `inline` underlined text link.
   */
  variant?: ButtonVariant | 'inline'
  /** Button size, ignored for the inline variant. */
  size?: ButtonSize
  /** Show the visual external-link icon. Default true. */
  icon?: boolean
  /** Add the visually-hidden "(opens in new tab)" cue. Default true. */
  cue?: boolean
  /** Nudge the icon on hover/focus of its parent link or `.group`. Default true. */
  nudge?: boolean
}

/**
 * The one way to render an external link on the site:
 * - `target="_blank"` + `rel="noopener noreferrer"`
 * - visual external-link icon
 * - visually-hidden "(opens in new tab)" text for screen readers
 * - optional pill button styling via `variant`
 */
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

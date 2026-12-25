import { formatWorkNumber, getWorkNumber, workCount } from '@/content/work'
import { cn } from '@/lib/cn'

export interface CatalogueNumberProps {
  /** Work slug; the 1-based number is derived from its position in workEntries. */
  slug: string
  /**
   * `index` → "04 / 25" (cards, lists). `entry` → "Project 04 of 25"
   * (work detail pages). Defaults to `index`.
   */
  variant?: 'index' | 'entry'
  className?: string
}

/**
 * Subtle catalogue index derived from registry order — never stored on entries.
 * Renders nothing for an unknown slug.
 */
export function CatalogueNumber({ slug, variant = 'index', className }: CatalogueNumberProps) {
  const position = getWorkNumber(slug)
  if (position === undefined) return null

  const number = formatWorkNumber(position)
  const total = formatWorkNumber(workCount)

  return (
    <span className={cn('text-xs font-semibold text-muted tabular-nums', className)}>
      {variant === 'entry' ? (
        <>
          Project {number} of {total}
        </>
      ) : (
        <>
          <span className="text-text">{number}</span> / {total}
        </>
      )}
    </span>
  )
}

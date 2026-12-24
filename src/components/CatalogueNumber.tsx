import { formatWorkNumber, getWorkNumber, workCount } from '@/content/work'
import { cn } from '@/lib/cn'

export interface CatalogueNumberProps {
  /** Work slug; the 1-based number is derived from its position in workEntries. */
  slug: string
  /**
   * `index` → "04 / 25" (cards, lists). `entry` → "Entry 04 — 25"
   * (work detail pages). Defaults to `index`.
   */
  variant?: 'index' | 'entry'
  className?: string
}

/**
 * Mono catalogue index derived from registry order — never stored on entries.
 * Renders nothing for an unknown slug.
 */
export function CatalogueNumber({ slug, variant = 'index', className }: CatalogueNumberProps) {
  const position = getWorkNumber(slug)
  if (position === undefined) return null

  const number = formatWorkNumber(position)
  const total = formatWorkNumber(workCount)

  return (
    <span
      className={cn(
        'font-mono text-mono font-semibold text-muted uppercase tabular-nums',
        className,
      )}
    >
      {variant === 'entry' ? (
        <>
          Entry <span className="text-text">{number}</span> — {total}
        </>
      ) : (
        <>
          <span className="text-text">{number}</span> / {total}
        </>
      )}
    </span>
  )
}

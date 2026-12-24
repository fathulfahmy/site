import { Link } from '@tanstack/react-router'

import { type Work, resolveActionLabel, workPath } from '@/content/work'
import { cn } from '@/lib/cn'

import { CatalogueNumber } from './CatalogueNumber'
import { ExternalLink } from './ExternalLink'
import { ArrowRightIcon } from './icons'
import { ParallaxCover } from './motion'

export interface WorkCardProps {
  work: Work
  /** Load the cover eagerly with high fetch priority (above-the-fold use only). */
  eager?: boolean
  /** Enable desktop-only ±6% cover parallax (featured/home cards). Default off. */
  parallax?: boolean
  className?: string
}

/** Catalogue corner ticks shown on featured cards (decorative, never intercepts clicks). */
function CornerTicks() {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-2">
      <span className="absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2 border-accent" />
      <span className="absolute top-0 right-0 h-3 w-3 border-t-2 border-r-2 border-accent" />
      <span className="absolute bottom-0 left-0 h-3 w-3 border-b-2 border-l-2 border-accent" />
      <span className="absolute right-0 bottom-0 h-3 w-3 border-r-2 border-b-2 border-accent" />
    </span>
  )
}

/**
 * Shared work card for Home (featured) and /work (all entries).
 *
 * Layout: 16:10 cover (aspect-ratio box, no layout shift) with catalogue index
 * "NN / 25" derived from the entry's position in workEntries, featured corner
 * ticks, serif title, tagline, primary external action button and a "Details"
 * link to /work/<slug>.
 *
 * Interaction: there are NO nested interactive elements.
 * - The title <Link> is stretched over the whole card via `::after` (inset 0),
 *   so clicking anywhere on the card opens the detail page.
 * - The primary action <ExternalLink> and the Details <Link> sit above the
 *   overlay with `relative z-10`, so they receive their own clicks/focus.
 * - Keyboard focus on the overlay title rings the whole card (.work-card CSS).
 * - Hover (no-preference motion only): cover scales 1 → 1.04, border turns
 *   accent, arrows nudge.
 *
 * Wrap cards in `<Reveal delay={index * MOTION.list.stagger}>` for the 40ms
 * list stagger; the card itself carries no entrance animation.
 */
export function WorkCard({ work, eager = false, parallax = false, className }: WorkCardProps) {
  const actionLabel = resolveActionLabel(work.action)
  const detailPath = workPath(work.slug)

  const cover = (
    <img
      src={work.cover}
      alt={`${work.title} cover plate`}
      width={1200}
      height={750}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
      className="h-full w-full object-cover transition-transform duration-300 ease-out-soft motion-safe:group-hover:scale-[1.04]"
    />
  )

  return (
    <article
      className={cn(
        'work-card group relative flex h-full flex-col overflow-hidden rounded-card border border-border bg-surface transition-colors duration-200 ease-out-soft hover:border-accent',
        className,
      )}
    >
      <div className="relative aspect-[16/10] overflow-hidden border-b border-border bg-surface-2">
        {parallax ? (
          <ParallaxCover className="h-full w-full">{cover}</ParallaxCover>
        ) : (
          <div className="h-full w-full">{cover}</div>
        )}

        <span className="pointer-events-none absolute top-3 left-3 z-10 inline-flex rounded-pill border border-border bg-bg/95 px-2.5 py-1">
          <CatalogueNumber slug={work.slug} className="text-text" />
        </span>

        {work.featured ? <CornerTicks /> : null}
      </div>

      <div className="flex flex-1 flex-col gap-2.5 p-5 sm:p-6">
        <h3 className="font-serif text-h3 text-text">
          <Link
            to={detailPath}
            className="work-card-link rounded-sm after:absolute after:inset-0 after:content-['']"
          >
            {work.title}
          </Link>
        </h3>

        <p className="text-[0.95rem] leading-relaxed text-muted">{work.tagline}</p>

        <div className="mt-auto flex flex-col items-start gap-1 pt-4">
          <ExternalLink
            href={work.action.href}
            variant="primary"
            size="sm"
            className="relative z-10"
          >
            {actionLabel}
          </ExternalLink>

          <Link
            to={detailPath}
            className="relative z-10 inline-flex min-h-11 items-center gap-1.5 rounded-sm px-0.5 text-[0.95rem] font-medium text-text underline decoration-border underline-offset-4 transition-colors duration-150 ease-out-soft hover:text-accent-text hover:decoration-accent"
          >
            Details
            <span className="sr-only"> for {work.title}</span>
            <ArrowRightIcon className="arrow-nudge text-[0.9em]" />
          </Link>
        </div>
      </div>
    </article>
  )
}

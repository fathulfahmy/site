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

/**
 * Shared work card for Home and /work — clean Airbnb-style listing card:
 * rounded cover, calm surface, bold sans title, short tagline, primary pill
 * action and a detail link. The stretched title link makes the whole card
 * navigate to /work/<slug>; the action and Details link sit above it, so
 * there are no nested interactive elements.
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
      className="h-full w-full object-cover transition-transform duration-500 ease-out-soft motion-safe:group-hover:scale-[1.03]"
    />
  )

  return (
    <article
      className={cn(
        'work-card group relative flex h-full flex-col overflow-hidden rounded-card border border-border bg-bg transition-[border-color,box-shadow] duration-300 ease-out-soft hover:border-border-strong hover:shadow-[0_14px_40px_-18px_rgb(0_0_0/0.28)] dark:hover:shadow-[0_14px_40px_-18px_rgb(0_0_0/0.7)]',
        className,
      )}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-surface-2">
        {parallax ? (
          <ParallaxCover className="h-full w-full">{cover}</ParallaxCover>
        ) : (
          <div className="h-full w-full">{cover}</div>
        )}

        <span className="pointer-events-none absolute top-3.5 left-3.5 z-10 inline-flex rounded-pill border border-border bg-bg/95 px-2.5 py-1 shadow-sm">
          <CatalogueNumber slug={work.slug} className="text-text" />
        </span>

        {work.featured ? (
          <span className="pointer-events-none absolute top-3.5 right-3.5 z-10 inline-flex rounded-pill bg-bg/95 px-2.5 py-1 text-[0.7rem] font-semibold text-text shadow-sm">
            Featured
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-5 sm:p-6">
        <h3 className="text-h3 font-semibold text-text">
          <Link
            to={detailPath}
            className="work-card-link rounded-md after:absolute after:inset-0 after:content-['']"
          >
            {work.title}
          </Link>
        </h3>

        <p className="text-[0.95rem] leading-relaxed text-muted">{work.tagline}</p>

        <div className="mt-auto flex flex-col items-start gap-1.5 pt-4">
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
            className="relative z-10 inline-flex min-h-11 items-center gap-1.5 rounded-md px-0.5 text-[0.925rem] font-semibold text-text underline decoration-border-strong underline-offset-4 transition-colors duration-150 ease-out-soft hover:text-muted hover:decoration-text"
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

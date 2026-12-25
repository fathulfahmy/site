import { Link } from '@tanstack/react-router'

import { type ActionKind, type Work, resolveActionLabel, workPath } from '@/content/work'
import { cn } from '@/lib/cn'

import { ExternalLink } from './ExternalLink'
import { ArrowRightIcon } from './icons'
import { ParallaxCover } from './motion'

export interface WorkCardProps {
  work: Work

  eager?: boolean

  parallax?: boolean
  className?: string
}

const KIND_BADGE: Record<ActionKind, string> = {
  website: 'Website',
  npm: 'npm package',
  marketplace: 'VS Code extension',
  source: 'Open source',
}

export function WorkCard({ work, eager = false, parallax = false, className }: WorkCardProps) {
  const actionLabel = resolveActionLabel(work.action)
  const detailPath = workPath(work.slug)

  const cover = (
    <img
      src={work.cover}
      alt={`${work.title} cover`}
      width={1200}
      height={750}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
      className="h-full w-full object-cover transition-transform duration-500 ease-out-soft motion-safe:group-hover:scale-[1.04]"
    />
  )

  return (
    <article className={cn('work-card group relative flex h-full flex-col', className)}>
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-surface-2 ring-1 ring-black/5 transition-shadow duration-300 ease-out-soft group-hover:shadow-[0_12px_30px_-10px_rgb(0_0_0/0.3)] dark:ring-white/10 dark:group-hover:shadow-[0_12px_30px_-8px_rgb(0_0_0/0.8)]">
        {parallax ? (
          <ParallaxCover className="h-full w-full">{cover}</ParallaxCover>
        ) : (
          <div className="h-full w-full">{cover}</div>
        )}

        <span className="pointer-events-none absolute top-3 left-3 z-10 inline-flex rounded-full bg-bg/95 px-3 py-1 text-xs font-semibold text-text shadow-sm backdrop-blur-sm">
          {KIND_BADGE[work.action.kind]}
        </span>

        {work.featured ? (
          <span className="pointer-events-none absolute top-3 right-3 z-10 inline-flex items-center gap-1 rounded-full bg-bg/95 px-3 py-1 text-xs font-bold text-accent shadow-sm backdrop-blur-sm">
            <span aria-hidden="true" className="text-[0.7rem] leading-none">
              ★
            </span>
            Featured
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col px-0.5 pt-4">
        <h3 className="text-h3 font-bold text-text">
          <Link
            to={detailPath}
            className="work-card-link rounded-md after:absolute after:inset-0 after:content-['']"
          >
            {work.title}
          </Link>
        </h3>

        <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-muted">{work.tagline}</p>

        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-4">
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
            className="relative z-10 inline-flex min-h-11 items-center gap-1.5 rounded-md text-sm font-semibold text-text underline decoration-border-strong underline-offset-4 transition-colors duration-150 ease-out-soft hover:text-accent hover:decoration-current"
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

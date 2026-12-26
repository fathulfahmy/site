import { Link } from '@tanstack/react-router'

import { type Work, resolveActionLabel, workPath } from '@/content/work'
import { cn } from '@/lib/cn'
import { buttonStyles } from '@/lib/styles'

import { ExternalLink } from './ExternalLink'

export interface WorkCardProps {
  work: Work

  eager?: boolean
  className?: string
}

export function WorkCard({ work, eager = false, className }: WorkCardProps) {
  const actionLabel = resolveActionLabel(work.action)
  const detailPath = workPath(work.slug)

  return (
    <article className={cn('work-card group relative flex h-full flex-col', className)}>
      <div className="relative aspect-[3/2] overflow-hidden rounded-2xl bg-surface-2">
        <img
          src={work.cover}
          alt={`${work.title} cover`}
          width={1200}
          height={800}
          loading={eager ? 'eager' : 'lazy'}
          fetchPriority={eager ? 'high' : undefined}
          decoding="async"
          className="h-full w-full object-cover"
        />
        {work.featured ? (
          <span className="absolute top-3 left-3 inline-flex items-center rounded-full bg-bg/95 px-2.5 py-1 text-xs leading-none font-semibold text-text shadow-[0_1px_2px_rgba(0,0,0,0.12),0_0_0_1px_rgba(0,0,0,0.04)] backdrop-blur-sm">
            Featured
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col px-0.5 pt-4">
        <h3 className="text-h2 font-medium text-text">
          <Link
            to={detailPath}
            className="work-card-link rounded-md after:absolute after:inset-0 after:content-[''] hover:underline hover:underline-offset-4"
          >
            {work.title}
          </Link>
        </h3>

        <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted">{work.tagline}</p>

        <div className="mt-auto flex flex-col items-start gap-2 pt-5">
          <Link
            to={detailPath}
            className={cn(buttonStyles({ variant: 'primary', size: 'sm' }), 'relative z-10')}
          >
            Read more
            <span className="sr-only">: {work.title}</span>
          </Link>

          <ExternalLink
            href={work.action.href}
            variant="inline"
            className="relative z-10 min-h-11 text-sm"
          >
            {actionLabel}
          </ExternalLink>
        </div>
      </div>
    </article>
  )
}

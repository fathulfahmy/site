import { Link } from '@tanstack/react-router'

import { ExternalLink } from '@/components/ExternalLink'
import { Reveal } from '@/components/motion'
import { WORK_CATEGORY_LABELS, type Work, formatWorkDate, resolveActionLabel } from '@/content/work'

import { getWorkBodyHtml } from '../work-body'
import { secondarySourceLink } from '../work-meta'

export interface WorkDetailProps {
  work: Work
}

export function WorkDetail({ work }: WorkDetailProps) {
  const actionLabel = resolveActionLabel(work.action)
  const sourceLink = secondarySourceLink(work)
  const bodyHtml = getWorkBodyHtml(work.slug)

  return (
    <article
      aria-labelledby="work-title"
      className="mx-auto grid w-full max-w-site grid-cols-1 gap-x-8 px-5 pb-16 sm:px-8 lg:grid-cols-12 lg:px-12"
    >
      <div className="col-span-full row-start-1 pt-5 md:pt-7">
        <Link
          to="/work"
          activeOptions={{ exact: true }}
          className="-ml-3 inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-medium text-text transition-colors duration-150 ease-out-soft hover:bg-subtle"
        >
          <span aria-hidden="true">←</span>
          All projects
        </Link>
      </div>

      <header className="col-span-full row-start-2 flex flex-col gap-3 pt-2 pb-7 lg:pb-9">
        <h1 id="work-title" className="max-w-[18ch] text-h1 font-medium text-text">
          {work.title}
        </h1>
        <p className="max-w-[48ch] text-lede text-muted">{work.tagline}</p>
        <p className="text-sm font-medium text-muted">{formatWorkDate(work)}</p>
      </header>

      <aside
        aria-label="Work details and actions"
        className="col-span-full row-start-3 mb-8 flex flex-col gap-6 rounded-2xl bg-subtle p-5 sm:p-6 lg:sticky lg:top-8 lg:col-span-4 lg:col-start-1 lg:row-start-3 lg:mb-0 lg:self-start"
      >
        <div className="flex flex-col items-stretch gap-3">
          <ExternalLink
            href={work.action.href}
            variant="primary"
            size="md"
            className="w-full text-center"
          >
            {actionLabel}
          </ExternalLink>

          {sourceLink ? (
            <ExternalLink
              href={sourceLink.href}
              variant="inline"
              className="min-h-11 self-start text-sm"
            >
              {sourceLink.label}
            </ExternalLink>
          ) : null}
        </div>

        <dl className="flex flex-col gap-5 border-t border-border pt-5">
          <div className="flex flex-col gap-1">
            <dt className="text-sm font-medium text-muted">Category</dt>
            <dd className="text-sm font-medium text-text">{WORK_CATEGORY_LABELS[work.category]}</dd>
          </div>

          {work.language ? (
            <div className="flex flex-col gap-1">
              <dt className="text-sm font-medium text-muted">Language</dt>
              <dd className="text-sm font-medium text-text">{work.language}</dd>
            </div>
          ) : null}

          {work.topics.length > 0 ? (
            <div className="flex flex-col gap-1">
              <dt className="text-sm font-medium text-muted">Topics</dt>
              <dd className="text-sm leading-relaxed text-text">{work.topics.join(', ')}</dd>
            </div>
          ) : null}
        </dl>
      </aside>

      <div className="col-span-full row-start-4 lg:col-span-8 lg:col-start-5 lg:row-start-3">
        <figure className="mb-8 overflow-hidden rounded-2xl bg-surface-2 lg:mb-10">
          <img
            src={work.cover}
            alt={`${work.title} cover`}
            width={1200}
            height={800}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className="block aspect-[3/2] h-auto w-full object-cover"
          />
        </figure>

        <Reveal>
          <div className="prose max-w-[65ch]" dangerouslySetInnerHTML={{ __html: bodyHtml }} />
        </Reveal>
      </div>
    </article>
  )
}

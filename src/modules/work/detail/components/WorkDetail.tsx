import { Link } from '@tanstack/react-router'

import { ExternalLink } from '@/components/ExternalLink'
import { Reveal } from '@/components/motion'
import { type Work, resolveActionLabel } from '@/content/work'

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
          className="-ml-3 inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-semibold text-text transition-colors duration-150 ease-out-soft hover:bg-surface"
        >
          <span aria-hidden="true">←</span>
          All projects
        </Link>
      </div>

      <header className="col-span-full row-start-2 flex flex-col gap-3 pt-2 pb-7 lg:pb-9">
        <h1 id="work-title" className="max-w-[18ch] text-h1 font-bold text-text">
          {work.title}
        </h1>
        <p className="max-w-[48ch] text-lede text-muted">{work.tagline}</p>
      </header>

      <aside
        aria-label="Project details and actions"
        className="col-span-full row-start-3 mb-8 flex flex-col gap-6 rounded-2xl border border-border bg-bg p-5 shadow-[0_6px_20px_rgb(0_0_0/0.06)] sm:p-6 lg:sticky lg:top-24 lg:col-span-4 lg:col-start-1 lg:row-start-4 lg:mb-0 lg:self-start"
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
          {work.language ? (
            <div className="flex flex-col gap-1">
              <dt className="text-sm font-medium text-muted">Language</dt>
              <dd className="text-sm font-semibold text-text">{work.language}</dd>
            </div>
          ) : null}

          {work.topics.length > 0 ? (
            <div>
              <dt className="text-sm font-medium text-muted">Topics</dt>
              <dd className="mt-2.5">
                <ul className="flex flex-wrap gap-2">
                  {work.topics.map((topic) => (
                    <li
                      key={topic}
                      className="rounded-full bg-surface-2 px-3 py-1.5 text-xs font-semibold text-text"
                    >
                      {topic}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ) : null}
        </dl>
      </aside>

      <figure className="col-span-full row-start-4 mb-8 overflow-hidden rounded-2xl bg-surface-2 ring-1 ring-black/5 lg:row-start-3 lg:mb-10 dark:ring-white/10">
        <img
          src={work.cover}
          alt={`${work.title} cover`}
          width={1200}
          height={750}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="block aspect-[16/10] h-auto w-full object-cover"
        />
      </figure>

      <div className="col-span-full row-start-5 lg:col-span-8 lg:col-start-5 lg:row-start-4 lg:pt-1">
        <Reveal>
          <div
            className="prose max-w-[65ch]"

            dangerouslySetInnerHTML={{ __html: bodyHtml }}
          />
        </Reveal>
      </div>
    </article>
  )
}

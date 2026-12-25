import { Link } from '@tanstack/react-router'

import { CatalogueNumber } from '@/components/CatalogueNumber'
import { ExternalLink } from '@/components/ExternalLink'
import { Reveal } from '@/components/motion'
import { type Work, resolveActionLabel } from '@/content/work'

import { getWorkBodyHtml } from '../work-body'
import { secondarySourceLink } from '../work-meta'

export interface WorkDetailProps {
  work: Work
}

/**
 * Work detail page — clean editorial layout:
 * back link, small catalogue index, bold sans title + tagline, a rounded
 * 16:10 cover, a sticky action/meta rail beside the readable markdown body.
 * On mobile the rail's primary action comes before the cover and body.
 */
export function WorkDetail({ work }: WorkDetailProps) {
  const actionLabel = resolveActionLabel(work.action)
  const sourceLink = secondarySourceLink(work)
  const bodyHtml = getWorkBodyHtml(work.slug)

  return (
    <article
      aria-labelledby="work-title"
      className="mx-auto grid w-full max-w-site grid-cols-1 gap-x-8 px-5 pb-16 sm:px-8 lg:grid-cols-12 lg:px-12"
    >
      <div className="col-span-full row-start-1 pt-6 md:pt-8">
        <Link
          to="/work"
          activeOptions={{ exact: true }}
          className="inline-flex min-h-11 items-center gap-2 rounded-pill pr-3 text-sm font-medium text-muted transition-colors duration-150 ease-out-soft hover:text-text"
        >
          <span aria-hidden="true">←</span>
          All projects
        </Link>
      </div>

      <header className="col-span-full row-start-2 flex flex-col gap-3 pt-2 pb-8 lg:pb-10">
        <CatalogueNumber slug={work.slug} variant="entry" />
        <h1 id="work-title" className="max-w-[18ch] text-h1 font-semibold text-text">
          {work.title}
        </h1>
        <p className="max-w-[48ch] text-lede text-muted">{work.tagline}</p>
      </header>

      {/*
        Desktop: sticky left rail beside the body. Mobile: compact action-first
        block above the cover.
      */}
      <aside
        aria-label="Project details and actions"
        className="col-span-full row-start-3 flex flex-col gap-6 pb-8 lg:sticky lg:top-24 lg:col-span-4 lg:col-start-1 lg:row-start-4 lg:self-start lg:border-t lg:border-border lg:pt-6 lg:pb-0"
      >
        <div className="order-1 flex flex-col items-stretch gap-3 lg:order-2">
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
              className="min-h-11 self-start text-[0.925rem]"
            >
              {sourceLink.label}
            </ExternalLink>
          ) : null}
        </div>

        <dl className="order-2 flex flex-col gap-5 border-t border-border pt-5 lg:order-1 lg:border-t-0 lg:pt-0">
          {work.language ? (
            <div className="flex flex-col gap-1.5">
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
                      className="rounded-pill bg-surface-2 px-3 py-1.5 text-xs font-medium text-text"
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

      <figure className="col-span-full row-start-4 mb-8 overflow-hidden rounded-panel border border-border bg-surface-2 lg:row-start-3 lg:mb-10">
        <img
          src={work.cover}
          alt={`${work.title} cover plate`}
          width={1200}
          height={750}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="block aspect-[16/10] h-auto w-full object-cover"
        />
      </figure>

      <div className="col-span-full row-start-5 lg:col-span-8 lg:col-start-5 lg:row-start-4 lg:pt-2">
        <Reveal>
          <div
            className="prose max-w-[65ch]"
            // Trusted repo-local markdown (src/content/work/<slug>.md) rendered by
            // renderMarkdown(); raw HTML is escaped and links are normalized there.
            dangerouslySetInnerHTML={{ __html: bodyHtml }}
          />
        </Reveal>
      </div>
    </article>
  )
}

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
 * Work detail page (spec section 2.3 and section 5.1 item 8).
 *
 * One responsive CSS grid drives both layouts with a single rail element:
 * - Mobile rows: back link -> title/tagline -> compact rail (primary action
 *   first, then source link, then language/topics) -> full-bleed cover -> body.
 * - Desktop rows: back link -> catalogue index + oversized title/tagline ->
 *   full-bleed cover -> sticky left rail (cols 1-4) beside the body column
 *   (cols 5-12, prose capped at 65ch).
 *
 * The cover is the one above-the-fold image: 1200x750 with explicit dimensions
 * and a 16:10 aspect box (no CLS) and high fetch priority.
 */
export function WorkDetail({ work }: WorkDetailProps) {
  const actionLabel = resolveActionLabel(work.action)
  const sourceLink = secondarySourceLink(work)
  const bodyHtml = getWorkBodyHtml(work.slug)

  return (
    <article
      aria-labelledby="work-title"
      className="mx-auto grid w-full max-w-site grid-cols-1 gap-x-8 px-5 pb-4 sm:px-8 lg:grid-cols-12 lg:px-12"
    >
      <div className="col-span-full row-start-1 pt-5 md:pt-7">
        <Link
          to="/work"
          activeOptions={{ exact: true }}
          className="inline-flex min-h-11 items-center gap-2 rounded-sm pr-2 font-mono text-mono font-semibold text-muted uppercase transition-colors duration-150 ease-out-soft hover:text-accent-text"
        >
          <span aria-hidden="true">←</span>
          All work
        </Link>
      </div>

      <header className="col-span-full row-start-2 grid grid-cols-1 gap-x-8 gap-y-2 pt-2 pb-7 md:pb-9 lg:grid-cols-12 lg:pt-4 lg:pb-12">
        <div className="lg:col-span-4 lg:pt-3">
          <CatalogueNumber slug={work.slug} variant="entry" />
        </div>
        <div className="lg:col-span-8">
          <h1 id="work-title" className="font-serif text-h1 text-text">
            {work.title}
          </h1>
          <p className="mt-4 max-w-[46ch] text-lede text-muted">{work.tagline}</p>
        </div>
      </header>

      {/*
        Left rail on desktop (sticky while the body scrolls), compact top block
        on mobile. Order swaps so the primary action leads on mobile while
        language/topics lead on desktop.
      */}
      <aside
        aria-label="Project details and actions"
        className="col-span-full row-start-3 flex flex-col gap-6 pb-8 lg:sticky lg:top-24 lg:col-span-4 lg:col-start-1 lg:row-start-4 lg:self-start lg:border-t lg:border-border lg:pt-6 lg:pb-0"
      >
        <div className="order-1 flex flex-col items-stretch gap-2.5 lg:order-2">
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
              className="min-h-11 self-start text-[0.95rem]"
            >
              {sourceLink.label}
            </ExternalLink>
          ) : null}
        </div>

        <dl className="order-2 flex flex-col gap-4 border-t border-border pt-5 lg:order-1 lg:border-t-0 lg:pt-0">
          {work.language ? (
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <dt className="font-mono text-mono font-semibold text-muted uppercase">Language</dt>
              <dd className="font-mono text-mono font-semibold text-text uppercase">
                {work.language}
              </dd>
            </div>
          ) : null}

          {work.topics.length > 0 ? (
            <div>
              <dt className="font-mono text-mono font-semibold text-muted uppercase">Topics</dt>
              <dd className="mt-2.5">
                <ul className="flex flex-wrap gap-2">
                  {work.topics.map((topic) => (
                    <li
                      key={topic}
                      className="rounded-pill border border-border bg-surface px-2.5 py-1 font-mono text-mono text-muted uppercase"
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

      {/* Full-bleed cover: negative gutters on mobile/tablet, 100vw breakout on desktop. */}
      <figure className="col-span-full row-start-4 -mx-5 border-y border-border bg-surface-2 sm:-mx-8 lg:row-start-3 lg:mr-0 lg:ml-[calc(50%_-_50vw)] lg:w-screen">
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

      <div className="col-span-full row-start-5 pt-10 pb-16 md:pb-24 lg:col-span-8 lg:col-start-5 lg:row-start-4 lg:pt-12 lg:pb-28">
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

import { siteTitles } from '../../../content/site.ts'
import { type Work, resolveActionLabel } from '../../../content/work.ts'

/**
 * Pure metadata helpers for the work detail route (no Vite or DOM imports so
 * they can be unit-tested with Node's native TypeScript runner).
 */

/** Document title for a work detail page: "<Project title> — Fathul Fahmy". */
export function workDetailTitle(work: Pick<Work, 'title'>): string {
  return siteTitles.workDetail(work.title)
}

/** App-relative path of the build-time generated OG card for a work entry. */
export function workOgImagePath(slug: string): string {
  return `/og/work-${slug}.png`
}

export interface SecondarySourceLink {
  href: string
  label: string
}

/**
 * The quieter secondary repo link shown whenever an entry has a `sourceUrl`
 * (spec section 2.3 / 3.2). Normally "View source on GitHub". When the primary
 * action itself already reads "View source on GitHub" (source-kind entries),
 * use clearer wording so two adjacent links never carry the same accessible
 * name for the same destination.
 */
export function secondarySourceLink(
  work: Pick<Work, 'action' | 'sourceUrl'>,
): SecondarySourceLink | null {
  if (!work.sourceUrl) return null
  const label =
    resolveActionLabel(work.action) === 'View source on GitHub'
      ? 'Browse the repository on GitHub'
      : 'View source on GitHub'
  return { href: work.sourceUrl, label }
}

/**
 * Factual schema.org JSON-LD for a work detail page (spec section 6):
 * only fields present in the content registry, never invented values.
 */
export function buildWorkJsonLd(work: Work, url: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    name: work.title,
    description: work.summary,
    url,
    ...(work.sourceUrl ? { codeRepository: work.sourceUrl } : {}),
    ...(work.language ? { programmingLanguage: work.language } : {}),
  }
}

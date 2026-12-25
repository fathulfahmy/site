import { siteTitles } from '../../../content/site.ts'
import type { Work } from '../../../content/work.ts'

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
 * The quieter secondary repo link shown when the entry's primary action goes
 * somewhere else (e.g. a live site, npm or marketplace listing). When the
 * primary action already opens the same GitHub repo (source repos and the
 * template), the secondary link is suppressed so the two buttons are never
 * redundant.
 */
export function secondarySourceLink(
  work: Pick<Work, 'action' | 'sourceUrl'>,
): SecondarySourceLink | null {
  if (!work.sourceUrl || work.sourceUrl === work.action.href) return null
  return { href: work.sourceUrl, label: 'View source on GitHub' }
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

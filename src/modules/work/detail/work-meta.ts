import { siteTitles } from '../../../content/site.ts'
import type { Work } from '../../../content/work.ts'

export function workDetailTitle(work: Pick<Work, 'title'>): string {
  return siteTitles.workDetail(work.title)
}

export function workOgImagePath(slug: string): string {
  return `/og/work-${slug}.png`
}

export interface SecondarySourceLink {
  href: string
  label: string
}

export function secondarySourceLink(
  work: Pick<Work, 'action' | 'sourceUrl'>,
): SecondarySourceLink | null {
  if (!work.sourceUrl || work.sourceUrl === work.action.href) return null
  return { href: work.sourceUrl, label: 'View source on GitHub' }
}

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

import { site } from '../../../content/site.ts'
import {
  type Work,
  formatWorkNumber,
  getFeaturedWork,
  getWorkNumber,
  workCount,
} from '../../../content/work.ts'

// Pure Home-page model (no React, no DOM). Kept free of `@/` aliases so
// `node --test` can import it directly, like src/lib/seo-core.ts.

export interface WordmarkLine {
  text: string
  /** The final word is set as the italic accent. */
  italic: boolean
}

export interface HomeCta {
  label: string
  /** Internal TanStack Router target. */
  to: '/work' | '/about'
  variant: 'primary' | 'secondary'
}

export interface HomeSplashModel {
  /** Mono eyebrow above the wordmark. */
  eyebrow: string
  /** Display wordmark split into line-mask lines. */
  wordmark: WordmarkLine[]
  positioning: string
  ctas: HomeCta[]
}

/** Splits the display name into lines; the final word carries the italic accent. */
export function wordmarkLines(name: string): WordmarkLine[] {
  const words = name.trim().split(/\s+/).filter(Boolean)
  return words.map((text, index) => ({
    text,
    italic: words.length > 1 && index === words.length - 1,
  }))
}

/** Splash copy and actions (spec §2.1, §5.1 #1). Editable via src/content/site.ts. */
export const homeSplash: HomeSplashModel = {
  eyebrow: `${site.role} · ${site.location}`,
  wordmark: wordmarkLines(site.name),
  positioning: site.positioningLine,
  ctas: [
    { label: 'Explore my work', to: '/work', variant: 'primary' },
    { label: 'About me', to: '/about', variant: 'secondary' },
  ],
}

export interface FeaturedHomeWork {
  work: Work
  /** Two-digit catalogue number derived from position in the full workEntries registry. */
  number: string
}

/** The three `featured: true` entries in registry order, numbered against all entries. */
export function getFeaturedHomeWork(): FeaturedHomeWork[] {
  return getFeaturedWork().map((work) => ({
    work,
    number: formatWorkNumber(getWorkNumber(work.slug) ?? 0),
  }))
}

/** Total catalogue size, e.g. 25 — used in the "browse all" rail copy. */
export const homeEntryCount = workCount

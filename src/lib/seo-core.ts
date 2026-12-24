import { site } from '../content/site.ts'
import { joinOrigin } from './absolute-url.ts'

export type PageMetaType = 'website' | 'article'

export interface PageMetaOptions {
  /** Full document title, already including "— Fathul Fahmy". */
  title: string
  /** Meta description for search and social cards. */
  description: string
  /** App-relative route path, e.g. `/work` or `/work/kintool`. */
  path: string
  /** App-relative OG image path, e.g. `/og/home.png`. */
  image: string
  /** Alt text for the OG image. Defaults to the document title. */
  imageAlt?: string
  /** `og:type`; defaults to `website`. Use `article` for work detail pages. */
  type?: PageMetaType
}

export interface PageMeta {
  meta: Array<Record<string, string>>
  links: Array<{ rel: string; href: string }>
}

/**
 * Builds the spec §6 `meta` and `links` arrays for a TanStack Start `head()`.
 * Pure variant that accepts an explicit origin (used by unit tests and by
 * `buildPageMeta` in `seo.ts`, which supplies SITE_URL).
 */
export function buildPageMetaForOrigin(origin: string, options: PageMetaOptions): PageMeta {
  const { title, description, path, image, imageAlt, type = 'website' } = options
  const url = joinOrigin(origin, path)
  const imageUrl = joinOrigin(origin, image)
  const alt = imageAlt ?? title

  return {
    meta: [
      { title },
      { name: 'description', content: description },
      { property: 'og:type', content: type },
      { property: 'og:site_name', content: site.name },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: url },
      { property: 'og:image', content: imageUrl },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:alt', content: alt },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: description },
      { name: 'twitter:image', content: imageUrl },
    ],
    links: [{ rel: 'canonical', href: url }],
  }
}

/**
 * JSON-LD helper. Add the returned object to a route's `head().scripts`:
 *
 * ```ts
 * head: () => ({
 *   ...buildPageMeta({ ... }),
 *   scripts: [jsonLdScript(personJsonLd())],
 * })
 * ```
 */
export function jsonLdScript(data: unknown): { type: 'application/ld+json'; children: string } {
  return {
    type: 'application/ld+json',
    // Escape "<" so a value containing "</script>" cannot break out of the tag.
    children: JSON.stringify(data).replace(/</g, '\\u003c'),
  }
}

/** Person schema for the Home page (spec §6). */
export function buildPersonJsonLd(origin: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    jobTitle: site.role,
    url: joinOrigin(origin, '/'),
    sameAs: [site.github, site.linkedin],
    // Schema.org `email` is the plain address, not a mailto: URL.
    email: site.email,
  }
}

import { site } from '../content/site.ts'
import { joinOrigin } from './absolute-url.ts'

export type PageMetaType = 'website' | 'article'

export interface PageMetaOptions {
  title: string

  description: string

  path: string

  image: string

  imageAlt?: string

  type?: PageMetaType
}

export interface PageMeta {
  meta: Array<Record<string, string>>
  links: Array<{ rel: string; href: string }>
}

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

export function jsonLdScript(data: unknown): { type: 'application/ld+json'; children: string } {
  return {
    type: 'application/ld+json',

    children: JSON.stringify(data).replace(/</g, '\\u003c'),
  }
}

export function buildPersonJsonLd(origin: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    jobTitle: site.role,
    url: joinOrigin(origin, '/'),
    sameAs: [site.github, site.linkedin],

    email: site.email,
  }
}

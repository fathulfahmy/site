import {
  type PageMeta,
  type PageMetaOptions,
  type PageMetaType,
  buildPageMetaForOrigin,
  buildPersonJsonLd,
  jsonLdScript,
} from './seo-core.ts'
import { SITE_URL } from './site-url.ts'

export type { PageMeta, PageMetaOptions, PageMetaType }

export function buildPageMeta(options: PageMetaOptions): PageMeta {
  return buildPageMetaForOrigin(SITE_URL, options)
}

export function personJsonLd(): Record<string, unknown> {
  return buildPersonJsonLd(SITE_URL)
}

export { jsonLdScript }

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

/**
 * Shared per-route metadata builder (spec §6).
 *
 * Usage in a page route:
 *
 * ```ts
 * export const Route = createFileRoute('/work')({
 *   head: () => ({
 *     ...buildPageMeta({
 *       title: 'Work — Fathul Fahmy',
 *       description: seoDescriptions.work,
 *       path: '/work',
 *       image: '/og/work.png',
 *     }),
 *   }),
 *   component: WorkPage,
 * })
 * ```
 *
 * `image` is an app-relative OG path such as `/og/work-kintool.png`; this
 * helper resolves it against SITE_URL. `type` defaults to `website`; pass
 * `article` on work detail pages.
 */
export function buildPageMeta(options: PageMetaOptions): PageMeta {
  return buildPageMetaForOrigin(SITE_URL, options)
}

/** Person JSON-LD for Home, resolved against SITE_URL. */
export function personJsonLd(): Record<string, unknown> {
  return buildPersonJsonLd(SITE_URL)
}

export { jsonLdScript }

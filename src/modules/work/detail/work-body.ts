import { renderMarkdown } from '@/lib/markdown'

/**
 * Markdown case-study bodies are imported as raw strings at build time from
 * `src/content/work/<slug>.md` (repo-local, trusted content - no runtime
 * fetch, no CMS). Vite inlines them into the SSR and client bundles so the
 * rendered HTML is identical during prerender and hydration.
 */
const workBodies = import.meta.glob<string>('/src/content/work/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const htmlCache = new Map<string, string>()

/** Rendered HTML for a work entry's markdown body. Throws when the file is missing. */
export function getWorkBodyHtml(slug: string): string {
  const cached = htmlCache.get(slug)
  if (cached !== undefined) return cached

  const source = workBodies[`/src/content/work/${slug}.md`]
  if (source === undefined) {
    throw new Error(`Missing markdown body for work entry "${slug}" (src/content/work/${slug}.md)`)
  }

  const html = renderMarkdown(source)
  htmlCache.set(slug, html)
  return html
}

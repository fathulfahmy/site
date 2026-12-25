import { renderMarkdown } from '@/lib/markdown'

const workBodies = import.meta.glob<string>('/src/content/work/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const htmlCache = new Map<string, string>()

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

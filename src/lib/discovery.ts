import { joinOrigin } from './absolute-url.ts'

/**
 * Build-time discovery file helpers (sitemap.xml + robots.txt).
 *
 * TanStack Start writes sitemap.xml from every page path it knows about,
 * including both `/work/` (index route discovery) and `/work` (canonical
 * crawled link). Canonical URLs are slash-less (except root), so the build
 * normalises and dedupes the `<loc>` entries and writes an absolute sitemap
 * URL into the deployed robots.txt. Both helpers are pure so they can be
 * unit-tested directly with Node's test runner.
 */

const URL_BLOCK = /[ \t]*<url>[\s\S]*?<\/url>\r?\n?/g
const LOC_TAG = /<loc>([\s\S]*?)<\/loc>/

/** Canonicalises one sitemap `<loc>`: root keeps its slash, other paths drop trailing slashes. */
export function canonicalizeLoc(loc: string): string {
  const trimmed = loc.trim()
  try {
    const url = new URL(trimmed)
    if (url.pathname !== '/') {
      const path = url.pathname.replace(/\/+$/, '')
      url.pathname = path.length > 0 ? path : '/'
    }
    return url.toString()
  } catch {
    return trimmed
  }
}

/**
 * Rewrites trailing-slash paths to their canonical form and removes duplicate
 * `<url>` blocks (first occurrence wins). Non-URL content is preserved.
 */
export function normalizeSitemapXml(xml: string): string {
  const seen = new Set<string>()
  const normalised = xml.replace(URL_BLOCK, (block) => {
    const match = block.match(LOC_TAG)
    if (!match) return block
    const loc = canonicalizeLoc(match[1] ?? '')
    if (seen.has(loc)) return ''
    seen.add(loc)
    return block.replace(match[0], `<loc>${loc}</loc>`)
  })
  return normalised.replace(/\r?\n/g, '\n')
}

/** Crawler rules for the deployed origin, with an absolute sitemap URL. */
export function buildRobotsTxt(origin: string): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${joinOrigin(origin, '/sitemap.xml')}\n`
}

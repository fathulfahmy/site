import { joinOrigin } from './absolute-url.ts'

const URL_BLOCK = /[ \t]*<url>[\s\S]*?<\/url>\r?\n?/g
const LOC_TAG = /<loc>([\s\S]*?)<\/loc>/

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

export function buildRobotsTxt(origin: string): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${joinOrigin(origin, '/sitemap.xml')}\n`
}

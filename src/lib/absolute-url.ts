/** Local-dev fallback when no SITE_URL is supplied at build time. */
export const DEFAULT_SITE_URL = 'http://localhost:3000'

/**
 * Normalises a build-time origin: trims whitespace, drops trailing slashes
 * and falls back to the local-dev default when empty.
 */
export function normalizeOrigin(origin: string | null | undefined): string {
  const trimmed = origin?.trim() ?? ''
  if (!trimmed) return DEFAULT_SITE_URL
  const withoutTrailingSlashes = trimmed.replace(/\/+$/, '')
  return withoutTrailingSlashes.length > 0 ? withoutTrailingSlashes : DEFAULT_SITE_URL
}

/**
 * Pure URL joining helper. Kept separate from `site-url.ts` so it can be
 * unit-tested without Vite's `import.meta.env`.
 */
export function joinOrigin(origin: string, path: string): string {
  const base = origin.replace(/\/+$/, '')
  if (!path || path === '/') return `${base}/`
  // Absolute URLs (e.g. an already-resolved CDN image) pass through untouched.
  if (/^[a-z][a-z\d+\-.]*:\/\//i.test(path)) return path
  return `${base}/${path.replace(/^\/+/, '')}`
}

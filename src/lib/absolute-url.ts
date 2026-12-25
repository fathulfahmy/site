export const DEFAULT_SITE_URL = 'http://localhost:3000'

export function normalizeOrigin(origin: string | null | undefined): string {
  const trimmed = origin?.trim() ?? ''
  if (!trimmed) return DEFAULT_SITE_URL
  const withoutTrailingSlashes = trimmed.replace(/\/+$/, '')
  return withoutTrailingSlashes.length > 0 ? withoutTrailingSlashes : DEFAULT_SITE_URL
}

export function joinOrigin(origin: string, path: string): string {
  const base = origin.replace(/\/+$/, '')
  if (!path || path === '/') return `${base}/`

  if (/^[a-z][a-z\d+\-.]*:\/\//i.test(path)) return path
  return `${base}/${path.replace(/^\/+/, '')}`
}

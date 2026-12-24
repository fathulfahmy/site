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

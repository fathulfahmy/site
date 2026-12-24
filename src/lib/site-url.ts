import { joinOrigin } from './absolute-url.ts'

/**
 * Build-time site origin (no trailing slash).
 *
 * Ticket 04 configures Vite's `define` so the `SITE_URL` env var reaches both
 * prerender and client builds. Local builds fall back to localhost only.
 * Never hardcode the production domain or the workers.dev verification host.
 */
export const SITE_URL = (import.meta.env.SITE_URL ?? 'http://localhost:3000').replace(/\/+$/, '')

/**
 * Resolves an app-relative path (e.g. `/og/home.png` or `/`) against SITE_URL.
 * Always produces exactly one slash between origin and path.
 */
export function absoluteUrl(path: string): string {
  return joinOrigin(SITE_URL, path)
}

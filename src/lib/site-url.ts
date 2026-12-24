import { joinOrigin, normalizeOrigin } from './absolute-url.ts'

/**
 * Build-time site origin (no trailing slash).
 *
 * Vite's `define` replaces `import.meta.env.SITE_URL` from the env-driven
 * `SITE_URL` value (shell or `.env.local`; see vite.config.ts). Local builds
 * fall back to localhost only. Never hardcode the production domain or the
 * workers.dev verification host.
 */
export const SITE_URL = normalizeOrigin(import.meta.env.SITE_URL)

/**
 * Resolves an app-relative path (e.g. `/og/home.png` or `/`) against SITE_URL.
 * Always produces exactly one slash between origin and path.
 */
export function absoluteUrl(path: string): string {
  return joinOrigin(SITE_URL, path)
}

import { joinOrigin, normalizeOrigin } from './absolute-url.ts'

export const SITE_URL = normalizeOrigin(import.meta.env.SITE_URL)

export function absoluteUrl(path: string): string {
  return joinOrigin(SITE_URL, path)
}

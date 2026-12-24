/**
 * Prefilled `mailto:` builder for the direct-email fallback (spec §2.5).
 *
 * Pure and runtime-import free so `node --test` can exercise it directly.
 */
import type { ContactFormValues } from './validation.ts'

export const DEFAULT_MAIL_SUBJECT = 'Hello Fathul'
export const DEFAULT_MAIL_BODY = 'Hi Fathul,\n\n'

/**
 * Replaces lone UTF-16 surrogates with U+FFFD so `encodeURIComponent` can
 * never throw `URIError` on text pasted from odd sources.
 */
function toWellFormed(value: string): string {
  return value.replace(
    /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g,
    '\uFFFD',
  )
}

function encode(value: string): string {
  return encodeURIComponent(toWellFormed(value))
}

/** Normalises every line break to CRLF, the form RFC 6068 recommends in `body`. */
export function normalizeMailLines(value: string): string {
  return value.replace(/\r\n?|\n/g, '\r\n')
}

function mailSubject(rawSubject: string): string {
  const singleLine = rawSubject.replace(/[\r\n\t]+/g, ' ').trim()
  return singleLine.length > 0 ? singleLine : DEFAULT_MAIL_SUBJECT
}

function mailBody(rawMessage: string): string {
  const trimmed = rawMessage.replace(/\r\n?/g, '\n').trim()
  return normalizeMailLines(trimmed.length > 0 ? trimmed : DEFAULT_MAIL_BODY)
}

/**
 * Builds `mailto:<to>?subject=...&body=...` from the current form values.
 *
 * - Subject ← the Subject field, or a sensible default when empty.
 * - Body ← the Message field, or a short greeting when empty.
 * - The visitor's email field is not embedded: their mail app already sends
 *   from their own address.
 * - Every reserved character (`&`, `#`, `?`, `%`, `+`, spaces, emoji) and
 *   every newline is percent-encoded; newlines become `%0D%0A`.
 */
export function buildMailtoHref(
  values: Pick<ContactFormValues, 'subject' | 'message'>,
  to: string,
): string {
  const subject = encode(mailSubject(values.subject))
  const body = encode(mailBody(values.message))
  return `mailto:${to}?subject=${subject}&body=${body}`
}

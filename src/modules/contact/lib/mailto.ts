import type { ContactFormValues } from './validation.ts'

export const DEFAULT_MAIL_SUBJECT = 'Hello Fathul'
export const DEFAULT_MAIL_BODY = 'Hi Fathul,\n\n'

function toWellFormed(value: string): string {
  return value.replace(
    /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g,
    '\uFFFD',
  )
}

function encode(value: string): string {
  return encodeURIComponent(toWellFormed(value))
}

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

export function buildMailtoHref(
  values: Pick<ContactFormValues, 'subject' | 'message'>,
  to: string,
): string {
  const subject = encode(mailSubject(values.subject))
  const body = encode(mailBody(values.message))
  return `mailto:${to}?subject=${subject}&body=${body}`
}

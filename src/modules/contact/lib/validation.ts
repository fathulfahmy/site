export interface ContactFormValues {
  email: string
  subject: string
  message: string

  company: string
}

export type ContactField = 'email' | 'subject' | 'message'

export type ContactFieldErrors = Partial<Record<ContactField, string>>

export interface ContactPayload {
  email: string
  subject: string
  message: string
}

export const CONTACT_FIELDS: readonly ContactField[] = ['email', 'subject', 'message']

export const CONTACT_FIELD_IDS: Record<ContactField, string> = {
  email: 'contact-email',
  subject: 'contact-subject',
  message: 'contact-message',
}

export const CONTACT_FIELD_LABELS: Record<ContactField, string> = {
  email: 'Your email',
  subject: 'Subject',
  message: 'Message',
}

export const CONTACT_HONEYPOT_ID = 'contact-company'
export const CONTACT_HONEYPOT_FIELD = 'company'

export const CONTACT_LIMITS = {
  emailMax: 254,
  subjectMin: 3,
  subjectMax: 120,
  messageMin: 10,
  messageMax: 2000,
} as const

export const EMPTY_CONTACT_FORM: ContactFormValues = {
  email: '',
  subject: '',
  message: '',
  company: '',
}

const EMAIL_PATTERN =
  /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/
const TLD_PATTERN = /^(?:[A-Za-z]{2,}|xn--[A-Za-z0-9-]{2,})$/i

export function isValidEmail(rawValue: string): boolean {
  const value = rawValue.trim()
  if (value.length === 0 || value.length > CONTACT_LIMITS.emailMax) return false
  if (!EMAIL_PATTERN.test(value)) return false
  const at = value.indexOf('@')
  const local = value.slice(0, at)
  const domain = value.slice(at + 1)
  if (local.length > 64) return false
  if (local.startsWith('.') || local.endsWith('.') || local.includes('..')) return false
  const labels = domain.split('.')
  const tld = labels[labels.length - 1] ?? ''
  return TLD_PATTERN.test(tld)
}

export function validateContactField(field: ContactField, rawValue: string): string | undefined {
  const value = rawValue.trim()

  if (field === 'email') {
    if (value.length === 0) return 'Enter your email address.'
    if (value.length > CONTACT_LIMITS.emailMax) {
      return `Email address must be ${CONTACT_LIMITS.emailMax} characters or fewer.`
    }
    if (!isValidEmail(value)) return 'Enter a valid email address, like name@example.com.'
    return undefined
  }

  if (field === 'subject') {
    if (value.length === 0) return 'Enter a subject.'
    if (value.length < CONTACT_LIMITS.subjectMin) {
      return `Subject must be at least ${CONTACT_LIMITS.subjectMin} characters.`
    }
    if (value.length > CONTACT_LIMITS.subjectMax) {
      return `Subject must be ${CONTACT_LIMITS.subjectMax} characters or fewer.`
    }
    return undefined
  }

  if (value.length === 0) return 'Enter a message.'
  if (value.length < CONTACT_LIMITS.messageMin) {
    return `Message must be at least ${CONTACT_LIMITS.messageMin} characters.`
  }
  if (value.length > CONTACT_LIMITS.messageMax) {
    return `Message must be ${CONTACT_LIMITS.messageMax} characters or fewer.`
  }
  return undefined
}

export function validateContactForm(values: ContactFormValues): ContactFieldErrors {
  const errors: ContactFieldErrors = {}
  for (const field of CONTACT_FIELDS) {
    const message = validateContactField(field, values[field])
    if (message) errors[field] = message
  }
  return errors
}

export function getFirstInvalidField(errors: ContactFieldErrors): ContactField | undefined {
  return CONTACT_FIELDS.find((field) => errors[field] !== undefined)
}

export function isHoneypotFilled(values: ContactFormValues): boolean {
  return values[CONTACT_HONEYPOT_FIELD].trim().length > 0
}

export function toContactPayload(values: ContactFormValues): ContactPayload {
  return {
    email: values.email.trim(),
    subject: values.subject.trim(),
    message: values.message.trim(),
  }
}

export function contactCharCount(rawValue: string): number {
  return rawValue.trim().length
}

import { type FormEvent, useRef, useState } from 'react'

import { Button } from '@/components/Button'
import { AlertIcon, ArrowRightIcon, CheckIcon } from '@/components/icons'
import { site } from '@/content/site'
import { cn } from '@/lib/cn'

import {
  EMAILJS_RATE_LIMIT_MS,
  currentTimeMs,
  describeContactSendError,
  describeMissingConfigMessage,
  describeRateLimitMessage,
  readEmailJsConfig,
  sendContactEmail,
} from '../lib/emailjs'
import {
  CONTACT_FIELDS,
  CONTACT_FIELD_IDS,
  CONTACT_FIELD_LABELS,
  CONTACT_HONEYPOT_FIELD,
  CONTACT_HONEYPOT_ID,
  CONTACT_LIMITS,
  type ContactField,
  type ContactFieldErrors,
  type ContactFormValues,
  EMPTY_CONTACT_FORM,
  contactCharCount,
  getFirstInvalidField,
  isHoneypotFilled,
  toContactPayload,
  validateContactField,
  validateContactForm,
} from '../lib/validation.ts'

type FormStatus = 'idle' | 'sending' | 'success' | 'error'

export interface ContactFormProps {
  values: ContactFormValues
  onValuesChange: (values: ContactFormValues) => void
}

const ALERT_BASE =
  'flex items-start gap-3 rounded-xl border px-4 py-3.5 text-[0.9375rem] leading-relaxed'
const ALERT_ERROR = 'border-danger-border bg-danger-surface text-danger-text'
const ALERT_SUCCESS = 'border-success-border bg-success-surface text-success-text'

const INPUT_BASE =
  'block w-full min-h-12 rounded-lg border bg-bg px-4 py-3 text-base text-text transition-[border-color,box-shadow] duration-150 hover:border-text'
const INPUT_VALID = 'border-border-strong'
const INPUT_INVALID = 'border-danger-border shadow-[0_0_0_1px_var(--color-danger-border)]'
const LABEL_CLASS = 'text-sm font-semibold text-text'
const REQUIRED_MARK = 'font-normal text-muted'
const HINT_CLASS = 'mt-2 text-[0.875rem] leading-snug text-muted'
const ERROR_CLASS = 'mt-2 text-[0.875rem] leading-snug font-medium text-danger-text'
const COUNTER_CLASS = 'text-xs font-medium text-muted tabular-nums'

interface FieldConfig {
  label: string
  hint: string

  maxLength?: number
  control: 'input' | 'textarea'
  type?: 'email' | 'text'
  autoComplete: string
  inputMode?: 'email'
  autoCapitalize?: 'off'
  spellCheck?: boolean
}

const FIELD_CONFIG: Record<ContactField, FieldConfig> = {
  email: {
    label: CONTACT_FIELD_LABELS.email,
    hint: 'Only used to reply to you.',
    control: 'input',
    type: 'email',
    autoComplete: 'email',
    inputMode: 'email',
    autoCapitalize: 'off',
    spellCheck: false,
  },
  subject: {
    label: CONTACT_FIELD_LABELS.subject,
    hint: `${CONTACT_LIMITS.subjectMin}–${CONTACT_LIMITS.subjectMax} characters.`,
    maxLength: CONTACT_LIMITS.subjectMax,
    control: 'input',
    type: 'text',
    autoComplete: 'off',
  },
  message: {
    label: CONTACT_FIELD_LABELS.message,
    hint: `${CONTACT_LIMITS.messageMin}–${CONTACT_LIMITS.messageMax} characters.`,
    maxLength: CONTACT_LIMITS.messageMax,
    control: 'textarea',
    autoComplete: 'off',
  },
}

function FieldError({ field, message }: { field: ContactField; message: string | undefined }) {
  if (!message) return null
  return (
    <p id={`${CONTACT_FIELD_IDS[field]}-error`} className={ERROR_CLASS}>
      Error: {message}
    </p>
  )
}

export function ContactForm({ values, onValuesChange }: ContactFormProps) {
  const [status, setStatus] = useState<FormStatus>('idle')
  const [errors, setErrors] = useState<ContactFieldErrors>({})
  const [errorMessage, setErrorMessage] = useState('')
  const [summaryVisible, setSummaryVisible] = useState(false)

  const emailRef = useRef<HTMLInputElement>(null)
  const subjectRef = useRef<HTMLInputElement>(null)
  const messageRef = useRef<HTMLTextAreaElement>(null)
  const submittedRef = useRef(false)
  const lastAttemptAtRef = useRef<number | null>(null)

  const errorEntries = CONTACT_FIELDS.flatMap((field) => {
    const message = errors[field]
    return message ? [{ field, message }] : []
  })
  const showSummary = summaryVisible && errorEntries.length > 0
  const isSending = status === 'sending'

  function focusField(field: ContactField | undefined) {
    if (field === 'email') emailRef.current?.focus()
    else if (field === 'subject') subjectRef.current?.focus()
    else if (field === 'message') messageRef.current?.focus()
  }

  function assignFieldRef(
    field: ContactField,
    node: HTMLInputElement | HTMLTextAreaElement | null,
  ) {
    if (field === 'email') emailRef.current = node as HTMLInputElement | null
    else if (field === 'subject') subjectRef.current = node as HTMLInputElement | null
    else messageRef.current = node as HTMLTextAreaElement | null
  }

  function setFieldError(field: ContactField, message: string | undefined) {
    const nextErrors = { ...errors }
    if (message) nextErrors[field] = message
    else delete nextErrors[field]
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length === 0) setSummaryVisible(false)
  }

  function updateField(field: keyof ContactFormValues, rawValue: string) {
    onValuesChange({ ...values, [field]: rawValue })

    if (status === 'success') setStatus('idle')
    if (field === 'company') return

    if (errors[field] !== undefined) {
      setFieldError(field, validateContactField(field, rawValue))
    }
  }

  function handleBlur(field: ContactField) {
    if (!submittedRef.current && values[field].trim() === '') return
    setFieldError(field, validateContactField(field, values[field]))
  }

  function resetForm() {
    submittedRef.current = false
    setErrors({})
    setSummaryVisible(false)
    setErrorMessage('')
    onValuesChange({ ...EMPTY_CONTACT_FORM })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSending) return

    if (isHoneypotFilled(values)) {
      setStatus('success')
      resetForm()
      return
    }

    submittedRef.current = true
    const nextErrors = validateContactForm(values)
    setErrors(nextErrors)
    setErrorMessage('')
    if (Object.keys(nextErrors).length > 0) {
      setSummaryVisible(true)
      setStatus('idle')
      focusField(getFirstInvalidField(nextErrors))
      return
    }
    setSummaryVisible(false)

    const now = currentTimeMs()
    const lastAttempt = lastAttemptAtRef.current
    if (lastAttempt !== null && now - lastAttempt < EMAILJS_RATE_LIMIT_MS) {
      setStatus('error')
      setErrorMessage(describeRateLimitMessage(site.email))
      return
    }

    const config = readEmailJsConfig()
    if (!config) {
      setStatus('error')
      setErrorMessage(describeMissingConfigMessage(site.email))
      return
    }

    lastAttemptAtRef.current = now
    setStatus('sending')
    try {
      await sendContactEmail(config, toContactPayload(values))
      setStatus('success')
      resetForm()
    } catch (error) {
      setStatus('error')
      setErrorMessage(describeContactSendError(error, site.email))
    }
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-busy={isSending || undefined}
      className="relative rounded-2xl border border-border bg-bg p-5 shadow-[0_6px_20px_rgb(0_0_0/0.06)] sm:p-8 md:p-10"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-auto left-[-10000px] h-px w-px overflow-hidden"
      >
        <label htmlFor={CONTACT_HONEYPOT_ID}>Company (leave this field empty)</label>
        <input
          id={CONTACT_HONEYPOT_ID}
          name={CONTACT_HONEYPOT_FIELD}
          type="text"
          value={values.company}
          onChange={(event) => updateField('company', event.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
        />
      </div>

      {showSummary ? (
        <div role="alert" className={cn(ALERT_BASE, ALERT_ERROR, 'mb-6')}>
          <AlertIcon className="mt-0.5 shrink-0 text-[1.15em]" />
          <div>
            <p className="font-semibold">
              {errorEntries.length === 1
                ? 'Please fix this field before sending:'
                : `Please fix these ${errorEntries.length} fields before sending:`}
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {errorEntries.map(({ field, message }) => (
                <li key={field}>
                  <a
                    href={`#${CONTACT_FIELD_IDS[field]}`}
                    className="underline decoration-current underline-offset-4"
                    onClick={(event) => {
                      event.preventDefault()
                      focusField(field)
                    }}
                  >
                    {CONTACT_FIELD_LABELS[field]}: {message}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}

      <div className="space-y-6">
        {CONTACT_FIELDS.map((field) => {
          const config = FIELD_CONFIG[field]
          const error = errors[field]
          const id = CONTACT_FIELD_IDS[field]
          const hintId = `${id}-hint`
          const errorId = `${id}-error`
          const describedBy = cn(hintId, error && errorId)
          const count = config.maxLength === undefined ? undefined : contactCharCount(values[field])
          const controlClassName = cn(
            INPUT_BASE,
            field === 'message' && 'min-h-[11rem] resize-y',
            error ? INPUT_INVALID : INPUT_VALID,
            'mt-2',
          )

          return (
            <div key={field}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <label htmlFor={id} className={LABEL_CLASS}>
                  {config.label} <span className={REQUIRED_MARK}>(required)</span>
                </label>
                {config.maxLength !== undefined ? (
                  <span className={COUNTER_CLASS}>
                    {count} / {config.maxLength}
                  </span>
                ) : null}
              </div>

              {config.control === 'textarea' ? (
                <textarea
                  ref={(node) => assignFieldRef(field, node)}
                  id={id}
                  name={field}
                  rows={7}
                  value={values[field]}
                  onChange={(event) => updateField(field, event.target.value)}
                  onBlur={() => handleBlur(field)}
                  required
                  autoComplete={config.autoComplete}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={describedBy}
                  className={controlClassName}
                />
              ) : (
                <input
                  ref={(node) => assignFieldRef(field, node)}
                  id={id}
                  name={field}
                  type={config.type}
                  value={values[field]}
                  onChange={(event) => updateField(field, event.target.value)}
                  onBlur={() => handleBlur(field)}
                  required
                  autoComplete={config.autoComplete}
                  inputMode={config.inputMode}
                  autoCapitalize={config.autoCapitalize}
                  spellCheck={config.spellCheck}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={describedBy}
                  className={controlClassName}
                />
              )}

              <p id={hintId} className={HINT_CLASS}>
                {config.hint}
              </p>
              <FieldError field={field} message={error} />
            </div>
          )
        })}
      </div>

      {status === 'error' ? (
        <div role="alert" className={cn(ALERT_BASE, ALERT_ERROR, 'mt-6')}>
          <AlertIcon className="mt-0.5 shrink-0 text-[1.15em]" />
          <div>
            <p className="font-semibold">Message not sent</p>
            <p className="mt-1">{errorMessage}</p>
          </div>
        </div>
      ) : null}

      <div
        role="status"
        aria-live="polite"
        className={status === 'success' ? cn(ALERT_BASE, ALERT_SUCCESS, 'mt-6') : 'sr-only'}
      >
        {status === 'success' ? (
          <>
            <CheckIcon className="mt-0.5 shrink-0 text-[1.2em]" />
            <div>
              <p className="font-semibold">Message sent</p>
              <p className="mt-1">
                Thanks for reaching out. I&rsquo;ll reply to the email address you gave as soon as I
                can.
              </p>
            </div>
          </>
        ) : status === 'sending' ? (
          'Sending your message…'
        ) : null}
      </div>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="submit"
          size="lg"
          disabled={isSending}
          aria-busy={isSending || undefined}
          className="w-full sm:w-auto"
        >
          {isSending ? 'Sending…' : 'Send message'}
          {isSending ? null : <ArrowRightIcon className="arrow-nudge text-[1.05em]" />}
        </Button>
        <p className="text-sm leading-relaxed text-muted sm:max-w-[19rem] sm:text-right">
          Prefer your own email app? The direct email options are below the form.
        </p>
      </div>
    </form>
  )
}

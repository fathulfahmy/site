import { type FormEvent, useRef, useState } from 'react'

import { Button } from '@/components/Button'
import { ArrowRightIcon, CheckIcon } from '@/components/icons'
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
} from '../emailjs'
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
} from '../validation.ts'
import { AlertIcon } from './icons'

type FormStatus = 'idle' | 'sending' | 'success' | 'error'

export interface ContactFormProps {
  values: ContactFormValues
  onValuesChange: (values: ContactFormValues) => void
}

const ALERT_BASE =
  'flex items-start gap-3 rounded-[10px] border px-4 py-3.5 text-[0.9375rem] leading-relaxed'
const ALERT_ERROR =
  'border-[#c0392b] bg-[#fdecea] text-[#6e1414] dark:border-[#ff9b91] dark:bg-[#3b1d1d] dark:text-[#ffd9d4]'
const ALERT_SUCCESS =
  'border-[#2f7d32] bg-[#edf7ed] text-[#1b4d1e] dark:border-[#86c98a] dark:bg-[#1b2f1d] dark:text-[#d3ecd4]'

const INPUT_BASE = 'block w-full min-h-11 rounded-[10px] border bg-bg px-4 py-3 text-base text-text'
const INPUT_VALID = 'border-border hover:border-accent'
const INPUT_INVALID = 'border-[#c0392b] dark:border-[#ff9b91]'
const LABEL_CLASS = 'text-[0.95rem] font-medium text-text'
const REQUIRED_MARK = 'font-normal text-muted'
const HINT_CLASS = 'mt-2 text-[0.875rem] leading-snug text-muted'
const ERROR_CLASS = 'mt-2 text-[0.9rem] leading-snug font-medium text-[#a61b1b] dark:text-[#ffb4ab]'
const COUNTER_CLASS = 'font-mono text-[0.75rem] leading-none text-muted tabular-nums'

function FieldError({ field, message }: { field: ContactField; message: string | undefined }) {
  if (!message) return null
  return (
    <p id={`${CONTACT_FIELD_IDS[field]}-error`} className={ERROR_CLASS}>
      Error: {message}
    </p>
  )
}

/**
 * Contact form (spec §2.5, §5.6): 3 visible fields + hidden `company`
 * honeypot, custom validation on submit (inline errors + role="alert" summary
 * + focus to first invalid field), idle → sending → success → error states,
 * and a dynamic-import-only EmailJS send.
 *
 * No motion is applied to the fields, errors or status panels. Values live in
 * the parent so the always-visible mailto fallback updates live as you type.
 */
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
  const emailError = errors.email
  const subjectError = errors.subject
  const messageError = errors.message

  function focusField(field: ContactField | undefined) {
    if (field === 'email') emailRef.current?.focus()
    else if (field === 'subject') subjectRef.current?.focus()
    else if (field === 'message') messageRef.current?.focus()
  }

  /** Replaces one field's error using the current error map (one event at a time). */
  function setFieldError(field: ContactField, message: string | undefined) {
    const nextErrors = { ...errors }
    if (message) nextErrors[field] = message
    else delete nextErrors[field]
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length === 0) setSummaryVisible(false)
  }

  function updateField(field: keyof ContactFormValues, rawValue: string) {
    onValuesChange({ ...values, [field]: rawValue })
    // A new message hides a stale success confirmation, but keeps typed values
    // and any send-error alert (both stay accurate until the next submit).
    if (status === 'success') setStatus('idle')
    if (field === 'company') return
    // Once a field is showing an error, re-check it on every keystroke so the
    // message clears (or updates) immediately instead of nagging earlier.
    if (errors[field] !== undefined) {
      setFieldError(field, validateContactField(field, rawValue))
    }
  }

  function handleBlur(field: ContactField) {
    // Validate on blur once the field has content, or after a submit attempt.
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

    // Honeypot: bots that fill `company` get the ordinary success state, but
    // nothing is validated, sent, or loaded — no EmailJS import happens.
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

    // Defensive client-side rate limit (EmailJS allows one request/second).
    const now = currentTimeMs()
    const lastAttempt = lastAttemptAtRef.current
    if (lastAttempt !== null && now - lastAttempt < EMAILJS_RATE_LIMIT_MS) {
      setStatus('error')
      setErrorMessage(describeRateLimitMessage(site.email))
      return
    }

    // Missing/placeholder build-time env vars: never import the SDK, explain
    // the failure inline, and keep values + the prefilled fallback intact.
    const config = readEmailJsConfig()
    if (!config) {
      setStatus('error')
      setErrorMessage(describeMissingConfigMessage(site.email))
      return
    }

    lastAttemptAtRef.current = now
    setStatus('sending')
    try {
      // The SDK is dynamically imported inside sendContactEmail — only now.
      await sendContactEmail(config, toContactPayload(values))
      setStatus('success')
      resetForm()
    } catch (error) {
      setStatus('error')
      setErrorMessage(describeContactSendError(error, site.email))
    }
  }

  const subjectCount = contactCharCount(values.subject)
  const messageCount = contactCharCount(values.message)

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-busy={isSending || undefined}
      className="relative rounded-card border border-border bg-surface p-5 sm:p-8 md:p-10"
    >
      {/* Honeypot: off-screen (not display:none), unfocusable, hidden from AT. */}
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
        <div>
          <label htmlFor={CONTACT_FIELD_IDS.email} className={LABEL_CLASS}>
            Your email <span className={REQUIRED_MARK}>(required)</span>
          </label>
          <input
            ref={emailRef}
            id={CONTACT_FIELD_IDS.email}
            name="email"
            type="email"
            value={values.email}
            onChange={(event) => updateField('email', event.target.value)}
            onBlur={() => handleBlur('email')}
            required
            autoComplete="email"
            inputMode="email"
            autoCapitalize="off"
            spellCheck={false}
            aria-invalid={emailError ? true : undefined}
            aria-describedby={cn(
              `${CONTACT_FIELD_IDS.email}-hint`,
              emailError && `${CONTACT_FIELD_IDS.email}-error`,
            )}
            className={cn(INPUT_BASE, emailError ? INPUT_INVALID : INPUT_VALID, 'mt-2')}
          />
          <p id={`${CONTACT_FIELD_IDS.email}-hint`} className={HINT_CLASS}>
            Only used to reply to you.
          </p>
          <FieldError field="email" message={emailError} />
        </div>

        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <label htmlFor={CONTACT_FIELD_IDS.subject} className={LABEL_CLASS}>
              Subject <span className={REQUIRED_MARK}>(required)</span>
            </label>
            <span className={COUNTER_CLASS}>
              {subjectCount} / {CONTACT_LIMITS.subjectMax}
            </span>
          </div>
          <input
            ref={subjectRef}
            id={CONTACT_FIELD_IDS.subject}
            name="subject"
            type="text"
            value={values.subject}
            onChange={(event) => updateField('subject', event.target.value)}
            onBlur={() => handleBlur('subject')}
            required
            autoComplete="off"
            aria-invalid={subjectError ? true : undefined}
            aria-describedby={cn(
              `${CONTACT_FIELD_IDS.subject}-hint`,
              subjectError && `${CONTACT_FIELD_IDS.subject}-error`,
            )}
            className={cn(INPUT_BASE, subjectError ? INPUT_INVALID : INPUT_VALID, 'mt-2')}
          />
          <p id={`${CONTACT_FIELD_IDS.subject}-hint`} className={HINT_CLASS}>
            {CONTACT_LIMITS.subjectMin}–{CONTACT_LIMITS.subjectMax} characters.
          </p>
          <FieldError field="subject" message={subjectError} />
        </div>

        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <label htmlFor={CONTACT_FIELD_IDS.message} className={LABEL_CLASS}>
              Message <span className={REQUIRED_MARK}>(required)</span>
            </label>
            <span className={COUNTER_CLASS}>
              {messageCount} / {CONTACT_LIMITS.messageMax}
            </span>
          </div>
          <textarea
            ref={messageRef}
            id={CONTACT_FIELD_IDS.message}
            name="message"
            rows={7}
            value={values.message}
            onChange={(event) => updateField('message', event.target.value)}
            onBlur={() => handleBlur('message')}
            required
            autoComplete="off"
            aria-invalid={messageError ? true : undefined}
            aria-describedby={cn(
              `${CONTACT_FIELD_IDS.message}-hint`,
              messageError && `${CONTACT_FIELD_IDS.message}-error`,
            )}
            className={cn(
              INPUT_BASE,
              'min-h-[11rem] resize-y',
              messageError ? INPUT_INVALID : INPUT_VALID,
              'mt-2',
            )}
          />
          <p id={`${CONTACT_FIELD_IDS.message}-hint`} className={HINT_CLASS}>
            {CONTACT_LIMITS.messageMin}–{CONTACT_LIMITS.messageMax} characters.
          </p>
          <FieldError field="message" message={messageError} />
        </div>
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

      {/* One persistent polite live region: "Sending your message…" (sr-only)
          while in flight, then the inline success confirmation. */}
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
                Thanks for reaching out — I&rsquo;ll reply to the email address you gave as soon as
                I can.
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
        <p className="text-[0.875rem] leading-relaxed text-muted sm:max-w-[19rem] sm:text-right">
          Prefer your own email app? The direct email options are below the form.
        </p>
      </div>
    </form>
  )
}

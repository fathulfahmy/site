import { useEffect, useRef, useState } from 'react'

import { Button } from '@/components/Button'
import { ExternalLink } from '@/components/ExternalLink'
import { CheckIcon, CopyIcon, MailIcon } from '@/components/icons'
import { site, socialLinks } from '@/content/site'
import { buttonStyles } from '@/lib/styles'

import { copyText } from '../lib/clipboard'
import { buildMailtoHref } from '../lib/mailto'
import type { ContactFormValues } from '../lib/validation.ts'

type CopyState = 'idle' | 'copied' | 'manual'

const COPY_LABELS: Record<CopyState, string> = {
  idle: 'Copy',
  copied: 'Copied',
  manual: 'Selected',
}

const COPY_MESSAGES: Record<CopyState, string> = {
  idle: '',
  copied: 'Email address copied to clipboard.',
  manual: 'The address is selected. Press Ctrl+C (or ⌘C on Mac) to copy it.',
}

const COPY_ARIA_LABELS: Record<CopyState, string> = {
  idle: `Copy email address ${site.email} to clipboard`,
  copied: 'Email address copied to clipboard',
  manual: 'Email address selected. Press Ctrl+C or Command+C to copy it',
}

const COPY_FEEDBACK_MS = 3000

export interface DirectEmailProps {
  values: ContactFormValues
}

export function DirectEmail({ values }: DirectEmailProps) {
  const [copyState, setCopyState] = useState<CopyState>('idle')
  const emailRef = useRef<HTMLParagraphElement>(null)
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) clearTimeout(resetTimerRef.current)
    }
  }, [])

  const mailtoHref = buildMailtoHref(
    { subject: values.subject, message: values.message },
    site.email,
  )

  function selectEmailText() {
    const element = emailRef.current
    const selection = window.getSelection()
    if (!element || !selection) return
    const range = document.createRange()
    range.selectNodeContents(element)
    selection.removeAllRanges()
    selection.addRange(range)
  }

  async function handleCopy() {
    if (resetTimerRef.current !== null) clearTimeout(resetTimerRef.current)
    const outcome = await copyText(site.email, { selectFallback: selectEmailText })
    setCopyState(outcome)
    resetTimerRef.current = setTimeout(() => {
      setCopyState('idle')
      resetTimerRef.current = null
    }, COPY_FEEDBACK_MS)
  }

  return (
    <div className="rounded-2xl border border-border bg-bg p-5 shadow-[0_6px_20px_rgb(0_0_0/0.06)] sm:p-8 md:p-10">
      <p className="text-sm font-semibold text-muted">Email address</p>
      <p
        ref={emailRef}
        className="mt-2 text-[clamp(1.3rem,3.2vw,1.875rem)] leading-tight font-bold tracking-[-0.02em] break-words text-text select-all"
      >
        {site.email}
      </p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <a
          href={mailtoHref}
          className={buttonStyles({ size: 'md', className: 'w-full sm:w-auto' })}
        >
          <MailIcon className="text-[1.1em]" />
          Open in your email app
        </a>
        <Button
          id="copy-email-button"
          type="button"
          variant="secondary"
          size="md"
          onClick={handleCopy}
          aria-label={COPY_ARIA_LABELS[copyState]}
          className="w-full sm:w-auto"
        >
          {copyState === 'copied' ? (
            <CheckIcon className="text-[1.1em]" />
          ) : (
            <CopyIcon className="text-[1.1em]" />
          )}
          <span key={copyState} className="label-morph">
            {COPY_LABELS[copyState]}
          </span>
        </Button>
      </div>

      <p
        role="status"
        aria-live="polite"
        className="mt-3 min-h-6 text-[0.9rem] leading-snug text-muted"
      >
        {COPY_MESSAGES[copyState]}
      </p>

      <p className="mt-3 max-w-prose border-t border-border pt-5 text-[0.9rem] leading-relaxed text-muted">
        This opens your email app with the subject and message from the form above already filled
        in. If an app cuts off a long link, copy the address and paste it into a new message.
      </p>

      <div className="mt-7 border-t border-border pt-6">
        <h3 className="text-sm font-bold text-text">Find me online</h3>
        <ul className="mt-2 flex flex-wrap items-center gap-x-8">
          {socialLinks.map((link) => (
            <li key={link.href}>
              <ExternalLink href={link.href} className="min-h-11 text-sm">
                {link.label}
              </ExternalLink>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

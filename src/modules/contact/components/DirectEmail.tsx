import { useEffect, useRef, useState } from 'react'

import { Button } from '@/components/Button'
import { ExternalLink } from '@/components/ExternalLink'
import { CheckIcon, CopyIcon } from '@/components/icons'
import { site, socialLinks } from '@/content/site'
import { buttonStyles } from '@/lib/styles'

import { copyText } from '../clipboard'
import { buildMailtoHref } from '../mailto'
import type { ContactFormValues } from '../validation.ts'
import { MailIcon } from './icons'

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
  manual: 'Email address selected — press Ctrl+C or Command+C to copy it',
}

const COPY_FEEDBACK_MS = 3000

export interface DirectEmailProps {
  values: ContactFormValues
}

/**
 * Always-visible direct email fallback (spec §2.5), rendered in SSR HTML and
 * usable without JavaScript:
 * - plaintext address (selectable)
 * - copy button with "Copy" → "Copied" label morph + polite live feedback,
 *   falling back to execCommand and then selecting the text for manual copy
 * - mailto: link whose subject/body update live from the form values above
 * - social links ("Elsewhere")
 */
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
    <div className="rounded-card border border-border bg-surface p-5 sm:p-8 md:p-10">
      <p className="font-mono text-mono font-semibold text-muted uppercase">Email</p>
      <p
        ref={emailRef}
        className="mt-3 font-serif text-[clamp(1.5rem,4.2vw,2.5rem)] leading-tight break-words text-text select-all"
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
        The email-app button carries over the subject and message from the form above, or starts a
        fresh one when they are empty. Your email app adds your own address. Some apps cut off long
        mailto links — if yours does, copy the address and paste your text into a new email.
      </p>

      <div className="mt-8 border-t border-border pt-6">
        <h3 className="font-mono text-mono font-semibold text-muted uppercase">Elsewhere</h3>
        <ul className="mt-2 flex flex-wrap items-center gap-x-8">
          {socialLinks.map((link) => (
            <li key={link.href}>
              <ExternalLink href={link.href} className="min-h-11 text-[0.95rem]">
                {link.label}
              </ExternalLink>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

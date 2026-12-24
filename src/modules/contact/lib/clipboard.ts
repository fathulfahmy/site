/**
 * Copy-to-clipboard with graceful degradation (spec §2.5):
 *
 * 1. Clipboard API (`navigator.clipboard.writeText`) when available and allowed.
 * 2. Legacy `document.execCommand('copy')` via a temporary off-screen textarea.
 * 3. Caller-provided `selectFallback` (select the visible email text) and a
 *    `manual` outcome so the UI can show "press Ctrl+C" instructions.
 *
 * The copy operation is injectable, so the fallback chain is unit-testable in
 * plain Node without a DOM.
 */

export type CopyOutcome = 'copied' | 'manual'

export interface CopyTextDeps {
  /** Override the Clipboard API writer. */
  writeClipboard?: (text: string) => Promise<void>
  /** Override the legacy copy path; return true when the text was copied. */
  legacyCopy?: (text: string) => boolean
  /** Called when both copy paths fail so the visible text can be selected. */
  selectFallback?: (text: string) => void
}

type ClipboardWriter = (text: string) => Promise<void>

function defaultClipboardWriter(): ClipboardWriter | undefined {
  if (typeof navigator === 'undefined' || !navigator.clipboard) return undefined
  const clipboard = navigator.clipboard
  if (typeof clipboard.writeText !== 'function') return undefined
  return (text) => clipboard.writeText(text)
}

function defaultLegacyCopy(text: string): boolean {
  if (typeof document === 'undefined' || typeof document.execCommand !== 'function') return false

  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.setAttribute('aria-hidden', 'true')
  textarea.tabIndex = -1
  textarea.style.position = 'fixed'
  textarea.style.top = '0'
  textarea.style.left = '-9999px'
  textarea.style.opacity = '0'

  const previouslyFocused = document.activeElement
  document.body.appendChild(textarea)

  try {
    textarea.select()
    textarea.setSelectionRange(0, text.length)
    return document.execCommand('copy')
  } finally {
    textarea.remove()
    if (previouslyFocused instanceof HTMLElement || previouslyFocused instanceof SVGElement) {
      previouslyFocused.focus({ preventScroll: true })
    }
  }
}

/**
 * Tries, in order: Clipboard API → legacy execCommand → manual selection.
 * Never rejects; resolves with `'copied'` or `'manual'`.
 */
export async function copyText(text: string, deps: CopyTextDeps = {}): Promise<CopyOutcome> {
  const writeClipboard = deps.writeClipboard ?? defaultClipboardWriter()
  if (writeClipboard) {
    try {
      await writeClipboard(text)
      return 'copied'
    } catch {
      // Permission denied, insecure context or unfocused document: fall through.
    }
  }

  const legacyCopy = deps.legacyCopy ?? defaultLegacyCopy
  try {
    if (legacyCopy(text)) return 'copied'
  } catch {
    // execCommand can throw in odd sandboxes: fall through to manual selection.
  }

  deps.selectFallback?.(text)
  return 'manual'
}

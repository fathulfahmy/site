export type CopyOutcome = 'copied' | 'manual'

export interface CopyTextDeps {
  writeClipboard?: (text: string) => Promise<void>

  legacyCopy?: (text: string) => boolean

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

async function tryWriteClipboard(write: ClipboardWriter, text: string): Promise<boolean> {
  try {
    await write(text)
    return true
  } catch {
    return false
  }
}

function tryLegacyCopy(copy: (text: string) => boolean, text: string): boolean {
  try {
    return copy(text)
  } catch {
    return false
  }
}

export async function copyText(text: string, deps: CopyTextDeps = {}): Promise<CopyOutcome> {
  const writeClipboard = deps.writeClipboard ?? defaultClipboardWriter()
  if (writeClipboard && (await tryWriteClipboard(writeClipboard, text))) return 'copied'

  const legacyCopy = deps.legacyCopy ?? defaultLegacyCopy
  if (tryLegacyCopy(legacyCopy, text)) return 'copied'

  deps.selectFallback?.(text)
  return 'manual'
}

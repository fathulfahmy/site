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

export function isAppleTouchDevice(
  userAgent: string,
  platform: string,
  maxTouchPoints: number,
): boolean {
  if (/iPad|iPhone|iPod/i.test(userAgent)) return true
  return platform === 'MacIntel' && maxTouchPoints > 1
}

function currentAppleTouchDevice(): boolean {
  if (typeof navigator === 'undefined') return false
  return isAppleTouchDevice(
    navigator.userAgent ?? '',
    navigator.platform ?? '',
    navigator.maxTouchPoints ?? 0,
  )
}

function defaultLegacyCopy(text: string): boolean {
  if (typeof document === 'undefined' || typeof document.execCommand !== 'function') return false

  const appleTouch = currentAppleTouchDevice()
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('aria-hidden', 'true')
  textarea.tabIndex = -1
  textarea.style.position = 'fixed'
  textarea.style.top = '0'
  textarea.style.left = '-9999px'
  textarea.style.opacity = '0'

  if (appleTouch) {
    // iOS ignores select() on readonly textareas, so use a range selection on an editable one instead.
    textarea.style.fontSize = '16px'
    textarea.setAttribute('contenteditable', 'true')
    textarea.readOnly = false
  } else {
    textarea.setAttribute('readonly', '')
  }

  const previouslyFocused = document.activeElement
  document.body.appendChild(textarea)

  try {
    if (appleTouch) {
      textarea.focus({ preventScroll: true })
      const range = document.createRange()
      range.selectNodeContents(textarea)
      const selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
      textarea.setSelectionRange(0, text.length)
    } else {
      textarea.select()
      textarea.setSelectionRange(0, text.length)
    }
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
  // Run the synchronous execCommand path first so it stays inside the click's user gesture.
  // Awaiting the Clipboard API first can consume that gesture in stricter browsers (notably iOS
  // Safari), leaving the fallback unable to copy.
  const legacyCopy = deps.legacyCopy ?? defaultLegacyCopy
  if (tryLegacyCopy(legacyCopy, text)) return 'copied'

  const writeClipboard = deps.writeClipboard ?? defaultClipboardWriter()
  if (writeClipboard && (await tryWriteClipboard(writeClipboard, text))) return 'copied'

  deps.selectFallback?.(text)
  return 'manual'
}

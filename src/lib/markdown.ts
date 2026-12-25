import { Marked } from 'marked'

const EXTERNAL_HREF = /^(?:https?:)?\/\//i
const UNSAFE_HREF = /^(?:javascript|data|vbscript|file):/i

const EXTERNAL_LINK_ICON =
  '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="ml-1 inline-block size-[0.8em] align-[-0.05em]"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>'

const EXTERNAL_LINK_CUE = '<span class="sr-only"> (opens in new tab)</span>'

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function isExternalHref(href: string): boolean {
  return EXTERNAL_HREF.test(href.trim())
}

function safeHref(href: string): string | null {
  const value = href.trim()
  if (!value) return null

  let normalized = ''
  for (const char of value) {
    if (char.charCodeAt(0) > 0x20) normalized += char.toLowerCase()
  }
  if (UNSAFE_HREF.test(normalized)) return null
  return value
}

const markdown = new Marked({
  gfm: true,
  breaks: false,
  renderer: {
    heading({ tokens, depth }) {
      const level = Math.min(Math.max(depth, 2), 6)
      return `<h${level}>${this.parser.parseInline(tokens)}</h${level}>\n`
    },
    link(token) {
      const text = this.parser.parseInline(token.tokens)
      const href = safeHref(token.href)
      if (href === null) return text

      const title = token.title ? ` title="${escapeHtml(token.title)}"` : ''
      if (isExternalHref(href)) {
        return `<a href="${escapeHtml(href)}"${title} target="_blank" rel="noopener noreferrer">${text}${EXTERNAL_LINK_ICON}${EXTERNAL_LINK_CUE}</a>`
      }
      return `<a href="${escapeHtml(href)}"${title}>${text}</a>`
    },
    html({ text }) {
      if (text.replace(/<!--[\s\S]*?-->/g, '').trim() === '') return ''
      return escapeHtml(text)
    },
  },
})

export function renderMarkdown(source: string): string {
  return markdown.parse(source, { async: false })
}

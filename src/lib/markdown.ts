import { Marked } from 'marked'

/**
 * Markdown rendering for the trusted, repo-local case studies in
 * `src/content/work/*.md` (spec section 3 / section 4.1: marked 18, GFM).
 *
 * Differences from marked's stock HTML renderer, all aimed at the public page:
 * - Body headings never become `<h1>` (the page title owns the only h1).
 * - External links open in a new tab with `rel="noopener noreferrer"`, a
 *   decorative external-link icon and a visually-hidden "(opens in new tab)"
 *   cue, matching the shared <ExternalLink> component (spec section 3.2/5.6).
 * - Internal, anchor, mailto and tel links stay in the same tab.
 * - Raw HTML is escaped rather than injected, and unsafe URL schemes are
 *   dropped to plain text. Local content is trusted, but neither is needed.
 */

const EXTERNAL_HREF = /^(?:https?:)?\/\//i
const UNSAFE_HREF = /^(?:javascript|data|vbscript|file):/i

// Mirrors src/components/icons.tsx ArrowUpRightIcon (aria-hidden, currentColor).
const EXTERNAL_LINK_ICON =
  '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="ml-1 inline-block size-[0.8em] align-[-0.05em]"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>'

const EXTERNAL_LINK_CUE = '<span class="sr-only"> (opens in new tab)</span>'

/** Escapes text for use in HTML content or a double-quoted attribute. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/** True when the URL leaves the site and should open in a new tab. */
export function isExternalHref(href: string): boolean {
  return EXTERNAL_HREF.test(href.trim())
}

/** Returns a safe href (trimmed) or null for unsafe schemes. */
function safeHref(href: string): string | null {
  const value = href.trim()
  if (!value) return null
  // Strip control characters and whitespace before checking the scheme so
  // "java\nscript:" style bypasses are still rejected.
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
      // Body copy sits under the page's single <h1>: map any rogue `#` to <h2>.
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
      // Repo-local editorial notes (e.g. the REVIEW(copy) flag at the top of
      // each case study) are HTML comments: strip them instead of showing
      // escaped comment text. Any real raw HTML is still escaped.
      if (text.replace(/<!--[\s\S]*?-->/g, '').trim() === '') return ''
      return escapeHtml(text)
    },
  },
})

/** Renders trusted repo-local markdown to an HTML string (synchronous). */
export function renderMarkdown(source: string): string {
  return markdown.parse(source, { async: false })
}

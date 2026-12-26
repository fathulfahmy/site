import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { formatWorkDate, getWorkBySlug, workEntries } from '../src/content/work.ts'
import { isExternalHref, renderMarkdown } from '../src/lib/markdown.ts'
import {
  buildWorkJsonLd,
  secondarySourceLink,
  workDetailTitle,
  workOgImagePath,
} from '../src/modules/work/detail/work-meta.ts'

describe('renderMarkdown', () => {
  it('renders GFM paragraphs, emphasis and h2 headings', () => {
    const html = renderMarkdown('## The problem\n\nHello **world** and `code`.\n')

    assert.match(html, /<h2>The problem<\/h2>/)
    assert.match(html, /<p>Hello <strong>world<\/strong> and <code>code<\/code>\.<\/p>/)
  })

  it('never emits an h1 from markdown body headings', () => {
    const html = renderMarkdown('# Should not compete\n\n## Real section\n\n### Detail\n')

    assert.equal(html.includes('<h1'), false)
    assert.match(html, /<h2>Should not compete<\/h2>/)
    assert.match(html, /<h2>Real section<\/h2>/)
    assert.match(html, /<h3>Detail<\/h3>/)
  })

  it('opens external links in a new tab with rel, a visual icon and a screen-reader cue', () => {
    const html = renderMarkdown('[Install from npm](https://www.npmjs.com/package/kintool)\n')

    assert.match(html, /<a href="https:\/\/www\.npmjs\.com\/package\/kintool"[^>]*target="_blank"/)
    assert.match(html, /rel="noopener noreferrer"/)
    assert.match(html, /<svg[^>]*aria-hidden="true"/)
    assert.match(html, /<span class="sr-only"> \(opens in new tab\)<\/span>/)
  })

  it('leaves internal, anchor and mailto links in the same tab without the new-tab cue', () => {
    const html = renderMarkdown(
      '[All work](/work) and [section](#stack) and [email](mailto:contact@fathulfahmy.com)\n',
    )

    assert.match(html, /<a href="\/work">All work<\/a>/)
    assert.match(html, /<a href="#stack">section<\/a>/)
    assert.match(html, /<a href="mailto:contact@fathulfahmy\.com">email<\/a>/)
    assert.equal(html.includes('target="_blank"'), false)
    assert.equal(html.includes('opens in new tab'), false)
  })

  it('hides HTML-comment review flags while still rendering the body', () => {
    const html = renderMarkdown(
      '<!-- REVIEW(copy): drafted from repository README; review before publishing. -->\n\n## The problem\n\nBody copy.\n',
    )

    assert.equal(html.includes('REVIEW(copy)'), false)
    assert.equal(html.includes('&lt;!--'), false)
    assert.match(html, /<h2>The problem<\/h2>/)
    assert.match(html, /<p>Body copy\.<\/p>/)
  })

  it('escapes raw HTML instead of passing it through', () => {
    const html = renderMarkdown(
      '<script>alert(1)</script>\n\nInline <span onclick="evil()">text</span> here.\n',
    )

    assert.equal(html.includes('<script>'), false)
    assert.equal(html.includes('<span onclick'), false)
    assert.match(html, /&lt;script&gt;/)
    assert.match(html, /&lt;span onclick=&quot;evil\(\)&quot;&gt;/)
  })

  it('drops unsafe javascript: link targets but keeps the link text', () => {
    const html = renderMarkdown('[click](javascript:alert(1))\n')

    assert.equal(html.includes('javascript:'), false)
    assert.equal(html.includes('<a '), false)
    assert.match(html, /click/)
  })

  it('renders GFM tables, lists and fenced code blocks', () => {
    const html = renderMarkdown(
      [
        '| Tool | Purpose |',
        '| --- | --- |',
        '| Ventoy | Multiboot USB |',
        '',
        '1. Format the drive.',
        '2. Copy the ISOs.',
        '',
        '- Rescue',
        '- Installer',
        '',
        '```bash',
        'npm install kintool',
        '```',
      ].join('\n'),
    )

    assert.match(html, /<table>/)
    assert.match(html, /<th>Tool<\/th>/)
    assert.match(html, /<td>Ventoy<\/td>/)
    assert.match(html, /<ol>/)
    assert.match(html, /<ul>/)
    assert.match(html, /<pre><code class="language-bash">npm install kintool\n<\/code><\/pre>/)
  })
})

describe('isExternalHref', () => {
  it('treats http, https and protocol-relative URLs as external', () => {
    assert.equal(isExternalHref('https://example.test'), true)
    assert.equal(isExternalHref('http://example.test'), true)
    assert.equal(isExternalHref('//example.test/a'), true)
  })

  it('treats relative, anchor and mailto links as internal', () => {
    assert.equal(isExternalHref('/work'), false)
    assert.equal(isExternalHref('#stack'), false)
    assert.equal(isExternalHref('mailto:contact@fathulfahmy.com'), false)
  })
})

describe('work detail metadata helpers', () => {
  it('builds the exact "<Project title> | Fathul Fahmy" document title', () => {
    assert.equal(workDetailTitle({ title: 'Kintool' }), 'Kintool | Fathul Fahmy')
  })

  it('maps a slug to its generated OG card path', () => {
    assert.equal(workOgImagePath('kintool'), '/og/work-kintool.png')
    assert.equal(workOgImagePath('corporate-website-cms'), '/og/work-corporate-website-cms.png')
  })

  it('formats project dates and marks actively maintained projects as Present', () => {
    const kintool = getWorkBySlug('kintool')
    const aio = getWorkBySlug('aio-usb-drive')
    const lunar = getWorkBySlug('lunarkeymap')
    const barter = getWorkBySlug('the-barter-app')
    const minbar = getWorkBySlug('minbar')
    assert.ok(kintool)
    assert.ok(aio)
    assert.ok(lunar)
    assert.ok(barter)
    assert.ok(minbar)
    assert.equal(formatWorkDate(kintool), 'Aug 2025 – Present')
    assert.equal(formatWorkDate(aio), 'Oct 2025 – Present')
    assert.equal(formatWorkDate(lunar), 'Jul 2023 – Present')
    assert.equal(formatWorkDate(barter), 'Oct 2024 – Feb 2025')
    assert.equal(formatWorkDate(minbar), 'Feb 2026')
  })

  it('adds a quieter "View source on GitHub" link when the repo differs from the primary action', () => {
    const kintool = getWorkBySlug('kintool')
    assert.ok(kintool)
    assert.deepEqual(secondarySourceLink(kintool), {
      href: 'https://github.com/fathulfahmy/kintool',
      label: 'View source on GitHub',
    })
  })

  it('suppresses the secondary source link when it would duplicate the primary action', () => {
    const pose = getWorkBySlug('pose-detection')
    assert.ok(pose)
    assert.equal(secondarySourceLink(pose), null)
  })

  it('suppresses the secondary source link for the template repo with the same destination', () => {
    const template = getWorkBySlug('github-template')
    assert.ok(template)
    assert.equal(secondarySourceLink(template), null)
  })

  it('returns null when an entry has no sourceUrl', () => {
    assert.equal(
      secondarySourceLink({
        action: { label: 'Visit', href: 'https://example.test', kind: 'website' },
      }),
      null,
    )
  })

  it('builds factual SoftwareSourceCode JSON-LD for a work entry', () => {
    const kintool = getWorkBySlug('kintool')
    assert.ok(kintool)

    assert.deepEqual(buildWorkJsonLd(kintool, 'https://example.test/work/kintool'), {
      '@context': 'https://schema.org',
      '@type': 'SoftwareSourceCode',
      name: 'Kintool',
      description: kintool.summary,
      url: 'https://example.test/work/kintool',
      codeRepository: 'https://github.com/fathulfahmy/kintool',
      programmingLanguage: 'JavaScript',
    })
  })

  it('omits optional JSON-LD fields that are not in the content', () => {
    const aio = getWorkBySlug('aio-usb-drive')
    assert.ok(aio)
    const jsonLd = buildWorkJsonLd(aio, 'https://example.test/work/aio-usb-drive')
    assert.equal('programmingLanguage' in jsonLd, false)
    assert.equal(jsonLd.codeRepository, aio.sourceUrl)

    const minimal = buildWorkJsonLd(
      {
        slug: 'demo',
        title: 'Demo',
        tagline: 'Demo tagline',
        startDate: '2025-01',
        summary: 'Demo summary',
        kind: 'website',
        category: 'website',
        topics: [],
        featured: false,
        action: { label: 'Visit demo', href: 'https://example.test/demo', kind: 'website' },
        cover: '/images/work/demo.png',
      },
      'https://example.test/work/demo',
    )
    assert.deepEqual(minimal, {
      '@context': 'https://schema.org',
      '@type': 'SoftwareSourceCode',
      name: 'Demo',
      description: 'Demo summary',
      url: 'https://example.test/work/demo',
    })
  })

  it('has a unique title, summary and OG path for all 25 work entries', () => {
    assert.equal(workEntries.length, 25)
    assert.equal(new Set(workEntries.map((entry) => workDetailTitle(entry))).size, 25)
    assert.equal(new Set(workEntries.map((entry) => workOgImagePath(entry.slug))).size, 25)
  })
})

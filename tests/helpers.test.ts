import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { notFoundMeta, siteTitles } from '../src/content/site.ts'
import {
  formatWorkNumber,
  getFeaturedWork,
  getWorkNumber,
  workCount,
  workEntries,
} from '../src/content/work.ts'
import { joinOrigin, normalizeOrigin } from '../src/lib/absolute-url.ts'
import { cn } from '../src/lib/cn.ts'
import { buildRobotsTxt, canonicalizeLoc, normalizeSitemapXml } from '../src/lib/discovery.ts'
import { formatIndex, formatNumber } from '../src/lib/format-index.ts'
import { buildPageMetaForOrigin, buildPersonJsonLd, jsonLdScript } from '../src/lib/seo-core.ts'

describe('cn', () => {
  it('joins strings and skips falsy values', () => {
    assert.equal(cn('a', false, undefined, null, 'b', 0), 'a b')
  })

  it('flattens arrays and applies object keys with truthy values', () => {
    assert.equal(
      cn('base', ['one', ['two', false]], { active: true, hidden: false, extra: null }),
      'base one two active',
    )
  })
})

describe('joinOrigin', () => {
  const origin = 'https://example.test'

  it('keeps a single slash between origin and path', () => {
    assert.equal(joinOrigin(origin, '/work'), 'https://example.test/work')
    assert.equal(joinOrigin(origin, 'work'), 'https://example.test/work')
    assert.equal(joinOrigin(origin, '/og/home.png'), 'https://example.test/og/home.png')
  })

  it('normalises trailing slashes on the origin and leading slashes on the path', () => {
    assert.equal(
      joinOrigin('https://example.test///', '//work/kintool'),
      'https://example.test/work/kintool',
    )
  })

  it('returns the bare origin with a slash for root and empty paths', () => {
    assert.equal(joinOrigin(origin, '/'), 'https://example.test/')
    assert.equal(joinOrigin(origin, ''), 'https://example.test/')
  })

  it('passes absolute URLs through untouched', () => {
    assert.equal(
      joinOrigin(origin, 'https://cdn.example.test/a.png'),
      'https://cdn.example.test/a.png',
    )
  })
})

describe('normalizeOrigin', () => {
  it('trims whitespace and strips trailing slashes', () => {
    assert.equal(normalizeOrigin('https://shell.test/'), 'https://shell.test')
    assert.equal(normalizeOrigin('  https://shell.test///  '), 'https://shell.test')
  })

  it('falls back to the local dev origin when missing or blank', () => {
    assert.equal(normalizeOrigin(undefined), 'http://localhost:3000')
    assert.equal(normalizeOrigin(''), 'http://localhost:3000')
    assert.equal(normalizeOrigin('   '), 'http://localhost:3000')
    assert.equal(normalizeOrigin('///'), 'http://localhost:3000')
  })
})

describe('discovery files', () => {
  it('canonicalises trailing slashes on sitemap locations but keeps the root slash', () => {
    assert.equal(canonicalizeLoc('https://example.test/work/'), 'https://example.test/work')
    assert.equal(canonicalizeLoc('https://example.test/'), 'https://example.test/')
    assert.equal(
      canonicalizeLoc('https://example.test/work/kintool'),
      'https://example.test/work/kintool',
    )
  })

  it('dedupes /work/ and /work into one canonical /work entry while preserving other URLs', () => {
    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset>',
      '  <url>',
      '    <loc>https://example.test/</loc>',
      '  </url>',
      '  <url>',
      '    <loc>https://example.test/work/</loc>',
      '    <lastmod>2026-12-24</lastmod>',
      '  </url>',
      '  <url>',
      '    <loc>https://example.test/work</loc>',
      '    <lastmod>2026-12-24</lastmod>',
      '  </url>',
      '  <url>',
      '    <loc>https://example.test/work/kintool</loc>',
      '  </url>',
      '</urlset>',
    ].join('\n')

    const normalized = normalizeSitemapXml(xml)
    const locs = [...normalized.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])
    assert.deepEqual(locs, [
      'https://example.test/',
      'https://example.test/work',
      'https://example.test/work/kintool',
    ])
    assert.equal(normalized.includes('    <loc>https://example.test/work/</loc>'), false)
    assert.equal(normalized.includes('<lastmod>2026-12-24</lastmod>'), true)
  })

  it('builds robots.txt with an absolute sitemap URL and no double slash', () => {
    assert.equal(
      buildRobotsTxt('https://shell.test/'),
      'User-agent: *\nAllow: /\n\nSitemap: https://shell.test/sitemap.xml\n',
    )
    assert.equal(
      buildRobotsTxt('https://shell.test'),
      'User-agent: *\nAllow: /\n\nSitemap: https://shell.test/sitemap.xml\n',
    )
  })
})

describe('site title helpers', () => {
  it('composes the document titles from the shared site name with the em dash separator', () => {
    assert.equal(siteTitles.home, 'Fathul Fahmy | Full Stack AI Engineer')
    assert.equal(siteTitles.page('Work'), 'Work | Fathul Fahmy')
    assert.equal(siteTitles.page('Contact'), 'Contact | Fathul Fahmy')
    assert.equal(siteTitles.workDetail('Kintool'), 'Kintool | Fathul Fahmy')
  })

  it('shares one 404 title between the root head and the not-found component', () => {
    assert.equal(notFoundMeta.title, 'Page not found | Fathul Fahmy')
    assert.match(notFoundMeta.description, /go back home/i)
  })
})

describe('two-digit index helper', () => {
  it('formats values and zero-based indexes identically to the catalogue numerals', () => {
    assert.equal(formatNumber(1), '01')
    assert.equal(formatNumber(25), '25')
    assert.equal(formatIndex(0), '01')
    assert.equal(formatIndex(3), '04')
    assert.equal(formatIndex(24), '25')
  })
})

describe('catalogue numbering', () => {
  it('derives 1-based numbers from the date-sorted position in workEntries', () => {
    assert.equal(getWorkNumber('aio-usb-drive'), 1)
    assert.equal(getWorkNumber('kintool'), 2)
    assert.equal(getWorkNumber('corporate-website-cms'), 17)
    assert.equal(getWorkNumber('university-courses'), 25)
    assert.equal(getWorkNumber('not-a-project'), undefined)
  })

  it('orders work entries newest first, with ongoing projects at the top', () => {
    assert.deepEqual(
      workEntries.slice(0, 4).map((entry) => entry.slug),
      ['aio-usb-drive', 'kintool', 'lunarkeymap', 'urusmasjid'],
    )
    assert.equal(workEntries.at(-1)?.slug, 'university-courses')
  })

  it('formats numbers as two digits', () => {
    assert.equal(formatWorkNumber(1), '01')
    assert.equal(formatWorkNumber(4), '04')
    assert.equal(formatWorkNumber(25), '25')
  })

  it('has 25 entries with exactly 3 featured', () => {
    assert.equal(workCount, 25)
    assert.equal(workEntries.length, 25)
    assert.equal(getFeaturedWork().length, 3)
  })
})

describe('buildPageMetaForOrigin', () => {
  const options = {
    title: 'Work | Fathul Fahmy',
    description: 'All projects by Fathul Fahmy.',
    path: '/work',
    image: '/og/work.png',
  }

  it('builds the full spec section 6 meta and canonical link set', () => {
    const { meta, links } = buildPageMetaForOrigin('https://example.test/', options)

    assert.deepEqual(links, [{ rel: 'canonical', href: 'https://example.test/work' }])
    assert.deepEqual(meta, [
      { title: 'Work | Fathul Fahmy' },
      { name: 'description', content: 'All projects by Fathul Fahmy.' },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: 'Fathul Fahmy' },
      { property: 'og:title', content: 'Work | Fathul Fahmy' },
      { property: 'og:description', content: 'All projects by Fathul Fahmy.' },
      { property: 'og:url', content: 'https://example.test/work' },
      { property: 'og:image', content: 'https://example.test/og/work.png' },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:alt', content: 'Work | Fathul Fahmy' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: 'Work | Fathul Fahmy' },
      { name: 'twitter:description', content: 'All projects by Fathul Fahmy.' },
      { name: 'twitter:image', content: 'https://example.test/og/work.png' },
    ])
  })

  it('supports article type and custom image alt text', () => {
    const { meta } = buildPageMetaForOrigin('https://example.test', {
      ...options,
      path: '/work/kintool',
      image: '/og/work-kintool.png',
      type: 'article',
      imageAlt: 'Kintool cover plate',
    })

    const byKey = Object.fromEntries(
      meta
        .filter((entry) => !('title' in entry))
        .map((entry) => [entry.property ?? entry.name, entry.content]),
    )
    assert.equal(byKey['og:type'], 'article')
    assert.equal(byKey['og:url'], 'https://example.test/work/kintool')
    assert.equal(byKey['og:image'], 'https://example.test/og/work-kintool.png')
    assert.equal(byKey['og:image:alt'], 'Kintool cover plate')
    assert.equal(byKey['twitter:image'], 'https://example.test/og/work-kintool.png')
  })

  it('keeps the root slash on the home canonical URL', () => {
    const { links } = buildPageMetaForOrigin('https://example.test', {
      ...options,
      path: '/',
      image: '/og/home.png',
    })
    assert.deepEqual(links, [{ rel: 'canonical', href: 'https://example.test/' }])
  })
})

describe('JSON-LD helpers', () => {
  it('wraps structured data in an ld+json script tag entry', () => {
    const script = jsonLdScript({ '@type': 'Thing', name: 'A < B' })
    assert.equal(script.type, 'application/ld+json')
    assert.equal(script.children.includes('<'), false)
    assert.deepEqual(JSON.parse(script.children), { '@type': 'Thing', name: 'A < B' })
  })

  it('builds a Person schema from site content and the origin', () => {
    const person = buildPersonJsonLd('https://example.test/')
    assert.equal(person['@context'], 'https://schema.org')
    assert.equal(person['@type'], 'Person')
    assert.equal(person.name, 'Fathul Fahmy')
    assert.equal(person.jobTitle, 'Full Stack AI Engineer')
    assert.equal(person.url, 'https://example.test/')
    assert.equal(person.email, 'contact@fathulfahmy.com')
    assert.deepEqual(person.sameAs, [
      'https://github.com/fathulfahmy',
      'https://linkedin.com/in/fathulfahmy',
    ])
  })
})

import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { site } from '../src/content/site.ts'
import { workEntries } from '../src/content/work.ts'
import {
  getFeaturedHomeWork,
  homeEntryCount,
  homeSplash,
} from '../src/modules/home/lib/home-model.ts'

describe('home splash model', () => {
  it('uses the spec eyebrow, positioning line from content, and the two CTAs', () => {
    assert.equal(homeSplash.eyebrow, 'Full Stack AI Engineer · Malaysia')
    assert.equal(homeSplash.positioning, site.positioningLine)
    assert.deepEqual(homeSplash.ctas, [
      { label: 'See my work', to: '/work', variant: 'primary' },
      { label: 'About me', to: '/about', variant: 'secondary' },
    ])
  })

  it('splits the name into wordmark lines', () => {
    assert.deepEqual(homeSplash.wordmark, [{ text: 'Fathul' }, { text: 'Fahmy' }])
  })
})

describe('home selected work', () => {
  it('returns the three featured entries in reverse-chronological order', () => {
    const featured = getFeaturedHomeWork()

    assert.equal(featured.length, 3)
    assert.deepEqual(
      featured.map((item) => item.work.slug),
      ['aio-usb-drive', 'kintool', 'lunarkeymap'],
    )
    assert.deepEqual(Object.keys(featured[0] ?? {}), ['work'])
    assert.equal(homeEntryCount, 25)
  })

  it('keeps each selected entry identical to its registry entry and only selects featured work', () => {
    for (const item of getFeaturedHomeWork()) {
      assert.equal(
        item.work,
        workEntries.find((entry) => entry.slug === item.work.slug),
      )
      assert.equal(item.work.featured, true)
    }
  })
})

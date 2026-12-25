import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { experienceEntries, skillGroups } from '../src/content/experience.ts'
import { seoDescriptions, site } from '../src/content/site.ts'
import { aboutCopy, aboutMeta } from '../src/modules/about/constants/content.ts'

describe('about page content contract', () => {
  it('uses the spec metadata for the /about route', () => {
    assert.equal(aboutMeta.title, 'About | Fathul Fahmy')
    assert.equal(aboutMeta.path, '/about')
    assert.equal(aboutMeta.image, '/og/about.png')
    assert.equal(aboutMeta.type, 'website')
    assert.match(seoDescriptions.about, /Fathul Fahmy/)
  })

  it('drafts 2–3 non-empty bio paragraphs from site content', () => {
    assert.ok(site.bio.length >= 2 && site.bio.length <= 3)
    for (const paragraph of site.bio) assert.ok(paragraph.trim().length > 40)
  })

  it('renders the four real experience entries in spec order', () => {
    assert.deepEqual(
      experienceEntries.map(({ role, organisation, period }) => ({ role, organisation, period })),
      [
        { role: 'AI Engineer', organisation: 'DHL IT Services', period: '2026 – Present' },
        { role: 'Full Stack AI Engineer', organisation: 'AsiaQuest', period: '2025 – 2026' },
        {
          role: 'Software Engineer',
          organisation: 'Freelance / Open Source',
          period: '2023 – Present',
        },
        { role: 'Full Stack Developer', organisation: 'Webby', period: '2023' },
      ],
    )
  })

  it('covers all seven skill groups', () => {
    assert.deepEqual(
      skillGroups.map((group) => group.id),
      ['languages', 'frontend', 'backend', 'mobile', 'data', 'devops', 'tools'],
    )
    for (const group of skillGroups) {
      assert.ok(group.label.trim().length > 0)
      assert.ok(group.items.length > 0)
    }
  })

  it('specifies the 4:5 portrait with stable, meaningful alt text', () => {
    const { portrait } = aboutCopy
    assert.equal(portrait.src, '/images/me.jpg')
    assert.equal(portrait.width, 800)
    assert.equal(portrait.height, 1000)
    assert.equal(portrait.width * 5, portrait.height * 4)
    assert.ok(portrait.alt.length > 0)
    assert.match(portrait.alt, /Fathul Fahmy/)
  })

  it('models the accented About title as explicit parts', () => {
    assert.deepEqual(aboutCopy.title, { lead: 'Ab', accent: 'out' })
    assert.equal(`${aboutCopy.title.lead}${aboutCopy.title.accent}`, 'About')
  })
})

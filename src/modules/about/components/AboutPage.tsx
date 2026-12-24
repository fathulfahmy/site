import { PageHeader } from '@/components/PageHeader'
import { site } from '@/content/site'

import { aboutCopy } from '../constants/content'
import { BioSpread } from './BioSpread'
import { ExperienceTimeline } from './ExperienceTimeline'
import { SkillsStrip } from './SkillsStrip'

/**
 * About page (`/about`), composed as an "Index" spread:
 * PageHeader (mono eyebrow → serif H1 with italic accent → lede → role line)
 * → 01 Profile (4:5 portrait plate + bio) → 02 Experience (4 real roles)
 * → 03 Skills (7 groups). Header and footer come from the root route.
 */
export function AboutPage() {
  const { title, eyebrow, lede } = aboutCopy

  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <span className="text-accent-text">{eyebrow.lead}</span> / {eyebrow.trail}
          </>
        }
        title={
          <>
            {title.slice(0, 2)}
            <em className="text-accent-text italic">{title.slice(2)}</em>
          </>
        }
        lede={lede}
      >
        <p className="font-mono text-mono font-semibold text-muted uppercase">
          {site.role}
          <span aria-hidden="true" className="mx-2 text-accent-text">
            /
          </span>
          {site.location}
        </p>
      </PageHeader>

      <BioSpread />
      <ExperienceTimeline />
      <SkillsStrip />
    </>
  )
}

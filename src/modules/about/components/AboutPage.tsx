import { PageHeader } from '@/components/PageHeader'
import { site } from '@/content/site'

import { aboutCopy } from '../constants/content'
import { BioSpread } from './BioSpread'
import { ExperienceTimeline } from './ExperienceTimeline'
import { SkillsStrip } from './SkillsStrip'

/**
 * About page (`/about`): clean header, portrait + bio spread, real experience
 * timeline, and a compact skills strip. Header and footer come from the root.
 */
export function AboutPage() {
  const { title, lede } = aboutCopy

  return (
    <>
      <PageHeader
        title={
          <>
            {title.lead}
            {title.accent}
          </>
        }
        lede={lede}
      >
        <p className="text-sm font-medium text-muted">
          {site.role} · {site.location}
        </p>
      </PageHeader>

      <BioSpread />
      <ExperienceTimeline />
      <SkillsStrip />
    </>
  )
}

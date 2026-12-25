import { PageHeader } from '@/components/PageHeader'
import { site } from '@/content/site'

import { aboutCopy } from '../constants/content'
import { BioSpread } from './BioSpread'
import { ExperienceTimeline } from './ExperienceTimeline'
import { SkillsStrip } from './SkillsStrip'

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
        <p className="inline-flex items-center gap-2 text-sm font-medium text-muted">
          <span aria-hidden="true" className="size-2 rounded-full bg-brand" />
          {site.role} · {site.location}
        </p>
      </PageHeader>

      <BioSpread />
      <ExperienceTimeline />
      <SkillsStrip />
    </>
  )
}

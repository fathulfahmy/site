import { PageHeader } from '@/components/PageHeader'
import { Container, Section } from '@/components/layout'
import { workIntro } from '@/content/site'
import { getFeaturedWork, workCount, workEntries } from '@/content/work'

import { WorkGrid } from './WorkGrid'

export function WorkList() {
  return (
    <>
      <PageHeader title="Work" lede={workIntro}>
        <p className="flex flex-wrap items-center gap-x-2 text-sm font-medium text-muted">
          <span>{workCount} projects</span>
          <span aria-hidden="true">·</span>
          <span>{getFeaturedWork().length} featured</span>
        </p>
      </PageHeader>

      <Section aria-labelledby="work-index-heading" className="pt-10 md:pt-12 lg:pt-14">
        <Container>
          <h2 id="work-index-heading" className="text-h2 font-semibold text-text">
            Explore all projects
          </h2>

          <WorkGrid entries={workEntries} />
        </Container>
      </Section>
    </>
  )
}

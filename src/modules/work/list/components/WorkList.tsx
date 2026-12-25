import { PageHeader } from '@/components/PageHeader'
import { Container, Section } from '@/components/layout'
import { workIntro } from '@/content/site'
import { formatWorkNumber, getFeaturedWork, workCount, workEntries } from '@/content/work'

import { WorkGrid } from './WorkGrid'

const TOTAL = formatWorkNumber(workCount)
const FEATURED = formatWorkNumber(getFeaturedWork().length)

/**
 * `/work` page body: clean inner-page header with compact count pills, then
 * the full grid of all 25 projects in curated order. No filters, search or
 * pagination — every project is visible in one calm, scannable grid.
 */
export function WorkList() {
  return (
    <>
      <PageHeader eyebrow="Projects" title="Work" lede={workIntro}>
        <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-muted">
          <span className="rounded-pill bg-surface-2 px-3 py-1.5 text-text">{TOTAL} projects</span>
          <span className="rounded-pill bg-surface-2 px-3 py-1.5 text-text">
            {FEATURED} featured
          </span>
        </p>
      </PageHeader>

      <Section aria-labelledby="work-index-heading" className="pt-10 md:pt-12 lg:pt-14">
        <Container>
          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
            <h2 id="work-index-heading" className="text-h2 font-semibold text-text">
              Explore all projects
            </h2>
            <p className="text-sm text-muted">Every project, in one place</p>
          </div>

          <WorkGrid entries={workEntries} />
        </Container>
      </Section>
    </>
  )
}

import { PageHeader } from '@/components/PageHeader'
import { SectionLabel } from '@/components/SectionLabel'
import { Container, Section } from '@/components/layout'
import { workIntro } from '@/content/site'
import { formatWorkNumber, getFeaturedWork, workCount, workEntries } from '@/content/work'

import { WorkGrid } from './WorkGrid'

const TOTAL = formatWorkNumber(workCount)
const FEATURED = formatWorkNumber(getFeaturedWork().length)

/**
 * `/work` page body (spec §2.2, §5.1 "Index"):
 *
 * 1. PageHeader — mono eyebrow, display H1 "Work" with the italic accent
 *    word, the one-line intro from content, and a compact catalogue strip
 *    (entry count + featured count, both derived from work.ts, never stored).
 * 2. Index section — mono section label + range on a hairline row, then the
 *    full grid of all 25 entries in curated order.
 * 3. End mark — a printed-catalogue full stop (non-interactive).
 *
 * No filters, search or pagination: the brief is to show every project in
 * one scannable index. Both themes use semantic tokens only.
 */
export function WorkList() {
  return (
    <>
      <PageHeader
        eyebrow="Selected work / Index"
        title={<em className="text-accent-text italic">Work</em>}
        lede={workIntro}
      >
        <p className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-mono font-semibold text-muted uppercase">
          <span>
            <span className="text-text tabular-nums">{TOTAL}</span> entries
          </span>
          <span aria-hidden="true" className="h-3.5 w-px bg-border" />
          <span>
            <span className="text-text tabular-nums">{FEATURED}</span> featured
            <span className="hidden sm:inline">, marked with corner ticks</span>
          </span>
        </p>
      </PageHeader>

      <Section aria-labelledby="work-index-heading" className="pt-8 md:pt-10 lg:pt-12">
        <Container>
          <div className="grid grid-cols-1 gap-x-8 gap-y-2 border-b border-border pb-4 md:grid-cols-12 md:items-baseline md:pb-5">
            <SectionLabel
              id="work-index-heading"
              index="01"
              className="md:col-span-6 lg:col-span-3"
            >
              All entries
            </SectionLabel>
            <p className="font-mono text-mono font-semibold text-muted uppercase tabular-nums md:col-span-6 md:justify-self-end lg:col-span-9">
              <span className="text-text">01</span> – <span className="text-text">{TOTAL}</span> in
              curated order
            </p>
          </div>

          <WorkGrid entries={workEntries} />

          {/* Printed-catalogue end mark: quiet full stop after the last entry. */}
          <div className="mt-10 flex items-center justify-between gap-4 border-t border-border pt-5 md:mt-14">
            <p className="flex items-center gap-2.5 font-mono text-mono font-semibold text-muted uppercase">
              <span aria-hidden="true" className="h-2 w-2 bg-accent" />
              End of index
            </p>
            <p className="font-mono text-mono font-semibold text-muted uppercase tabular-nums">
              <span className="text-text">{TOTAL}</span> / {TOTAL} entries
            </p>
          </div>
        </Container>
      </Section>
    </>
  )
}

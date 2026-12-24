import { SectionLabel } from '@/components/SectionLabel'
import { Container, EditorialGrid, Section } from '@/components/layout'
import { Reveal } from '@/components/motion'
import { experienceEntries } from '@/content/experience'
import { MOTION } from '@/lib/motion'

import { aboutCopy } from '../constants/content'

/** Two-digit catalogue numeral for a timeline row, e.g. "01". */
function entryIndex(index: number): string {
  return String(index + 1).padStart(2, '0')
}

/**
 * Section 02 — Experience. An ordered list of the real roles from
 * `experienceEntries`, most recent first: hairline-separated rows with a mono
 * catalogue numeral, mono period, serif role heading and organisation.
 *
 * Row grid (md+): numeral | period | role + organisation. The period and role
 * columns line up with the Skills rows below. Rows reveal with the shared
 * 40ms list stagger; the markup is fully visible without JS.
 */
export function ExperienceTimeline() {
  return (
    <Section aria-labelledby="about-experience" className="border-t border-border">
      <Container>
        <EditorialGrid>
          <div className="lg:col-span-3">
            <SectionLabel id="about-experience" index="02">
              {aboutCopy.sections.experience}
            </SectionLabel>
          </div>

          <div className="lg:col-span-9">
            <ol className="border-b border-border">
              {experienceEntries.map((entry, index) => (
                <li key={`${entry.role}-${entry.organisation}`} className="border-t border-border">
                  <Reveal delay={index * MOTION.list.stagger}>
                    <div className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-3 gap-y-1.5 py-7 md:grid-cols-[2.5rem_10.5rem_minmax(0,1fr)] md:gap-x-6 md:py-8">
                      <span
                        aria-hidden="true"
                        className="col-start-1 row-span-2 row-start-1 font-mono text-mono font-semibold text-accent-text tabular-nums md:row-span-1"
                      >
                        {entryIndex(index)}
                      </span>

                      <p className="col-start-2 row-start-1 font-mono text-mono font-semibold text-muted uppercase tabular-nums">
                        {entry.period}
                      </p>

                      <div className="col-start-2 row-start-2 md:col-start-3 md:row-start-1">
                        <h3 className="font-serif text-h3 text-text">{entry.role}</h3>
                        <p className="mt-1.5 text-[0.95rem] leading-snug text-muted">
                          {entry.organisation}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </EditorialGrid>
      </Container>
    </Section>
  )
}

import { SectionLabel } from '@/components/SectionLabel'
import { Container, EditorialGrid, Section } from '@/components/layout'
import { Reveal } from '@/components/motion'
import { skillGroups } from '@/content/experience'
import { formatIndex } from '@/lib/format-index'

import { aboutCopy } from '../constants/content'

/**
 * Section 03 — Skills. A compact specification-sheet strip: one hairline row
 * per group from `skillGroups` (all seven), with a mono numeral + group label
 * on the left and the group's tools as small mono catalogue tags on the right
 * (the same pill species as Work topics and catalogue numbers).
 *
 * Markup is a description list (group label → list of tools), so screen
 * readers hear each tool in the context of its group. Pills wrap freely and
 * never exceed the column, keeping 320px free of horizontal overflow.
 */
export function SkillsStrip() {
  return (
    <Section aria-labelledby="about-skills" className="border-t border-border">
      <Container>
        <EditorialGrid>
          <div className="lg:col-span-3">
            <SectionLabel id="about-skills" index="03">
              {aboutCopy.sections.skills}
            </SectionLabel>
          </div>

          <div className="lg:col-span-9">
            <Reveal>
              <dl className="border-b border-border">
                {skillGroups.map((group, index) => (
                  <div
                    key={group.id}
                    className="grid grid-cols-1 gap-x-3 gap-y-3 border-t border-border py-5 md:grid-cols-[2.5rem_10.5rem_minmax(0,1fr)] md:items-baseline md:gap-x-6 md:gap-y-0 md:py-6"
                  >
                    <dt className="flex items-baseline gap-x-3 font-mono text-mono font-semibold text-muted uppercase md:col-span-2 md:gap-x-6">
                      <span
                        aria-hidden="true"
                        className="w-9 shrink-0 text-accent-text tabular-nums md:w-10"
                      >
                        {formatIndex(index)}
                      </span>
                      <span>{group.label}</span>
                    </dt>

                    <dd className="min-w-0">
                      <ul className="flex flex-wrap gap-1.5">
                        {group.items.map((item) => (
                          <li
                            key={item}
                            className="inline-flex max-w-full items-center rounded-pill border border-border bg-surface px-2.5 py-1 font-mono text-mono text-muted uppercase"
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </EditorialGrid>
      </Container>
    </Section>
  )
}

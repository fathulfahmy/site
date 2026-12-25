import { Container, Section } from '@/components/layout'
import { Reveal } from '@/components/motion'
import { skillGroups } from '@/content/experience'

import { aboutCopy } from '../constants/content'

/**
 * Skills section: one calm row per group from `skillGroups`, with the tools as
 * rounded monochrome pills. Markup is a description list so assistive tech
 * hears each group in context.
 */
export function SkillsStrip() {
  return (
    <Section aria-labelledby="about-skills" className="border-t border-border">
      <Container>
        <h2 id="about-skills" className="text-h2 font-semibold text-text">
          {aboutCopy.sections.skills}
        </h2>

        <Reveal>
          <dl className="mt-8 border-b border-border">
            {skillGroups.map((group) => (
              <div
                key={group.id}
                className="grid grid-cols-1 gap-x-8 gap-y-3 border-t border-border py-5 md:grid-cols-[10rem_minmax(0,1fr)] md:items-baseline md:py-6"
              >
                <dt className="text-sm font-semibold text-text">{group.label}</dt>

                <dd className="min-w-0">
                  <ul className="flex flex-wrap gap-2">
                    {group.items.map((item) => (
                      <li
                        key={item}
                        className="inline-flex max-w-full items-center rounded-pill bg-surface-2 px-3 py-1.5 text-sm font-medium text-text"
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
      </Container>
    </Section>
  )
}

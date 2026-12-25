import { Container, Section } from '@/components/layout'
import { Reveal } from '@/components/motion'
import { experienceEntries } from '@/content/experience'
import { MOTION } from '@/lib/motion'

import { aboutCopy } from '../constants/content'

export function ExperienceTimeline() {
  return (
    <Section aria-labelledby="about-experience" className="border-t-2 border-border">
      <Container>
        <h2 id="about-experience" className="text-h2 font-semibold text-text">
          {aboutCopy.sections.experience}
        </h2>

        <ol className="mt-8 border-b border-border">
          {experienceEntries.map((entry, index) => (
            <li key={`${entry.role}-${entry.organisation}`} className="border-t border-border">
              <Reveal delay={index * MOTION.list.stagger}>
                <div className="grid grid-cols-1 gap-x-8 gap-y-2 py-6 md:grid-cols-[10rem_minmax(0,1fr)] md:py-7">
                  <p className="text-sm font-medium text-muted tabular-nums">{entry.period}</p>
                  <div>
                    <h3 className="text-h3 font-medium text-text">{entry.role}</h3>
                    <p className="mt-1 text-[0.9375rem] text-muted">{entry.organisation}</p>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  )
}

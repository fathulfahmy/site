import { SectionLabel } from '@/components/SectionLabel'
import { WorkCard } from '@/components/WorkCard'
import { Container, Section } from '@/components/layout'
import { Reveal } from '@/components/motion'
import { workIntro } from '@/content/site'
import { MOTION } from '@/lib/motion'

import { getFeaturedHomeWork } from '../lib/home-model'

export function SelectedWork() {
  const featured = getFeaturedHomeWork()

  return (
    <Section aria-labelledby="selected-work" className="bg-bg pt-12 md:pt-16 lg:pt-20">
      <Container>
        <div>
          <SectionLabel id="selected-work">Featured work</SectionLabel>
          <p className="mt-3 max-w-[48ch] text-lede text-muted">{workIntro}</p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-x-4 gap-y-10 md:grid-cols-2 lg:mt-10 lg:grid-cols-3">
          {featured.map((item, index) => (
            <Reveal key={item.work.slug} delay={index * MOTION.list.stagger} className="h-full">
              <WorkCard work={item.work} className="h-full" />
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  )
}

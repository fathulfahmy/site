import { Link } from '@tanstack/react-router'

import { SectionLabel } from '@/components/SectionLabel'
import { WorkCard } from '@/components/WorkCard'
import { ArrowRightIcon } from '@/components/icons'
import { Container, Section } from '@/components/layout'
import { Reveal } from '@/components/motion'
import { workIntro } from '@/content/site'
import { cn } from '@/lib/cn'
import { MOTION } from '@/lib/motion'
import { buttonStyles } from '@/lib/styles'

import { getFeaturedHomeWork } from '../lib/home-model'

export function SelectedWork() {
  const featured = getFeaturedHomeWork()

  return (
    <Section aria-labelledby="selected-work" className="bg-bg pt-12 md:pt-16 lg:pt-20">
      <Container>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <SectionLabel id="selected-work">Featured projects</SectionLabel>
            <p className="mt-3 max-w-[48ch] text-lede text-muted">{workIntro}</p>
          </div>
          <Link
            to="/work"
            className={cn(
              buttonStyles({ variant: 'secondary', size: 'md' }),
              'group shrink-0 self-start sm:self-auto',
            )}
          >
            See all projects
            <ArrowRightIcon className="arrow-nudge text-[0.9em]" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-7 md:grid-cols-2 md:gap-8 lg:mt-10 lg:grid-cols-3">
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

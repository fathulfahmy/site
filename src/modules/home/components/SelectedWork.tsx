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

import { getFeaturedHomeWork, homeEntryCount } from '../lib/home-model'

/**
 * Selected work: a clean section heading with a short intro and a "View all
 * work" pill, followed by the three featured entries in a three-column card
 * grid. Cards share WorkCard and reveal with a subtle 40ms stagger.
 */
export function SelectedWork() {
  const featured = getFeaturedHomeWork()

  return (
    <Section aria-labelledby="selected-work" className="bg-bg">
      <Container>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <SectionLabel id="selected-work">Selected work</SectionLabel>
            <p className="mt-3 max-w-[48ch] text-lede text-muted">{workIntro}</p>
          </div>
          <Link
            to="/work"
            className={cn(
              buttonStyles({ variant: 'secondary', size: 'md' }),
              'group shrink-0 self-start sm:self-auto',
            )}
          >
            View all work
            <ArrowRightIcon className="arrow-nudge text-[0.9em]" />
          </Link>
        </div>

        <div className="mt-9 grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6 lg:mt-12 lg:grid-cols-3 lg:gap-7">
          {featured.map((item, index) => (
            <Reveal key={item.work.slug} delay={index * MOTION.list.stagger} className="h-full">
              <WorkCard work={item.work} className="h-full" />
            </Reveal>
          ))}
        </div>

        <p className="mt-8 border-t border-border pt-5 text-sm text-muted">
          A curated selection from {homeEntryCount} projects — the full portfolio is on the Work
          page.
        </p>
      </Container>
    </Section>
  )
}

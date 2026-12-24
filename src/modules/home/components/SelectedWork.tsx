import { Link } from '@tanstack/react-router'

import { SectionLabel } from '@/components/SectionLabel'
import { WorkCard } from '@/components/WorkCard'
import { ArrowRightIcon } from '@/components/icons'
import { Container, EditorialGrid, Section } from '@/components/layout'
import { Reveal } from '@/components/motion'
import { workIntro } from '@/content/site'
import { cn } from '@/lib/cn'
import { MOTION } from '@/lib/motion'
import { inlineLinkStyles } from '@/lib/styles'

import { getFeaturedHomeWork, homeEntryCount } from '../lib/home-model'

/**
 * Selected work (spec §2.1, §5.1 #2–#4): editorial 12-column spread with a
 * sticky mono section label in cols 1–3 and the three `featured` entries in
 * cols 4–12. The first entry leads at full content width, the other two sit
 * side by side. Cards use the shared WorkCard (catalogue number "NN / 25"
 * derived from the full registry, cover, title, tagline, external primary
 * action and detail link), reveal with a 40ms stagger, and enable the shared
 * desktop-only ±6% cover parallax.
 */
export function SelectedWork() {
  const featured = getFeaturedHomeWork()

  return (
    <Section aria-labelledby="selected-work" className="bg-bg">
      <Container>
        <EditorialGrid>
          <SectionLabel id="selected-work" index="01" className="lg:col-span-3 lg:pt-1.5">
            Selected work
          </SectionLabel>

          <div className="lg:col-span-9">
            <Reveal>
              <p className="max-w-[42ch] text-lede text-muted">{workIntro}</p>
            </Reveal>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:mt-10 lg:gap-8">
              {featured.map((item, index) => (
                <Reveal
                  key={item.work.slug}
                  delay={index * MOTION.list.stagger}
                  className={cn('h-full', index === 0 && 'md:col-span-2')}
                >
                  <WorkCard work={item.work} parallax className="h-full" />
                </Reveal>
              ))}
            </div>

            <div className="mt-10 flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="font-mono text-mono font-semibold text-muted uppercase">
                Full index — {homeEntryCount} entries
              </p>
              <Link
                to="/work"
                className={cn(inlineLinkStyles, 'group min-h-11 self-start sm:self-auto')}
              >
                Browse all work
                <ArrowRightIcon className="arrow-nudge text-[0.9em]" />
              </Link>
            </div>
          </div>
        </EditorialGrid>
      </Container>
    </Section>
  )
}

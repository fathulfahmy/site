import { Container } from '@/components/layout'
import { Reveal } from '@/components/motion'
import { site } from '@/content/site'

import { aboutCopy } from '../constants/content'
import { PortraitPlate } from './PortraitPlate'

/**
 * Profile section: portrait beside the bio paragraphs on desktop, stacked
 * below `lg`. Simple, airy, Airbnb-Newsroom-style editorial rhythm.
 */
export function BioSpread() {
  return (
    <section
      aria-labelledby="about-profile"
      className="pt-12 pb-14 md:pt-16 md:pb-20 lg:pt-20 lg:pb-24"
    >
      <Container>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <Reveal className="max-w-[22rem] lg:col-span-5 lg:max-w-none">
            <PortraitPlate />
          </Reveal>

          <Reveal className="lg:col-span-7" delay={0.08}>
            <h2 id="about-profile" className="text-h2 font-semibold text-text">
              {aboutCopy.sections.profile}
            </h2>
            <div className="mt-5 max-w-[58ch] space-y-5 text-body text-muted">
              {site.bio.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  )
}

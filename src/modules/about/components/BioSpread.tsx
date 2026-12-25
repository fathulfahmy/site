import { Container } from '@/components/layout'
import { Reveal } from '@/components/motion'
import { site } from '@/content/site'

import { aboutCopy } from '../constants/content'
import { PortraitPlate } from './PortraitPlate'

export function BioSpread() {
  return (
    <section aria-labelledby="about-profile" className="py-12 md:py-16 lg:py-20">
      <Container>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
          <Reveal className="max-w-[22rem] lg:col-span-5 lg:max-w-none">
            <PortraitPlate />
          </Reveal>

          <Reveal className="lg:col-span-7" delay={0.08}>
            <h2 id="about-profile" className="text-h2 font-semibold text-text">
              {aboutCopy.sections.profile}
            </h2>
            <div className="mt-5 max-w-[58ch] space-y-4 text-[1.0625rem] leading-[1.6] text-text md:text-[1.125rem] md:leading-[1.6]">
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

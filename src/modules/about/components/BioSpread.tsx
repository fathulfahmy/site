import { SectionLabel } from '@/components/SectionLabel'
import { Container, EditorialGrid } from '@/components/layout'
import { Reveal } from '@/components/motion'
import { site } from '@/content/site'

import { aboutCopy } from '../constants/content'
import { PortraitPlate } from './PortraitPlate'

/**
 * Section 01 — Profile. The opening spread: sticky mono label in the left
 * rail (cols 1–3), then a nested 9-column grid (aligned to page cols 4–12)
 * with the 4:5 portrait (4 cols) beside the three bio paragraphs (5 cols).
 * Below `lg` the portrait caps at 22rem and stacks above the bio.
 *
 * The first paragraph opens with a serif accent drop cap.
 */
export function BioSpread() {
  return (
    <section
      aria-labelledby="about-profile"
      className="pt-12 pb-18 md:pt-16 md:pb-26 lg:pt-20 lg:pb-36"
    >
      <Container>
        <EditorialGrid>
          <div className="lg:col-span-3">
            <SectionLabel id="about-profile" index="01">
              {aboutCopy.sections.profile}
            </SectionLabel>
          </div>

          <div className="grid grid-cols-1 gap-x-8 gap-y-10 lg:col-span-9 lg:grid-cols-9 lg:items-start">
            <Reveal className="max-w-[22rem] lg:col-span-4 lg:max-w-none">
              <PortraitPlate />
            </Reveal>

            <Reveal className="lg:col-span-5" delay={0.08}>
              <div className="max-w-[46ch] space-y-5 text-body text-text">
                {site.bio.map((paragraph, index) => (
                  <p
                    key={index}
                    className={
                      index === 0
                        ? 'first-letter:float-left first-letter:mt-1 first-letter:mr-2.5 first-letter:font-serif first-letter:text-[3.4em] first-letter:leading-[0.72] first-letter:text-accent-text'
                        : undefined
                    }
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </Reveal>
          </div>
        </EditorialGrid>
      </Container>
    </section>
  )
}

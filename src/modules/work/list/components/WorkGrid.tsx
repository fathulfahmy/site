import { WorkCard } from '@/components/WorkCard'
import { Reveal } from '@/components/motion'
import type { Work } from '@/content/work'
import { MOTION } from '@/lib/motion'

export interface WorkGridProps {
  /** Entries in curated registry order; position drives the catalogue numbers. */
  entries: Work[]
}

/**
 * Number of columns the grid has at its widest breakpoint (spec §5.4:
 * 1 col < 640, 2 col ≥ 768, 3 col ≥ 1024). Used only to scope the reveal
 * stagger to a row so a card near the end of the list never waits ~1s.
 */
const WIDEST_COLUMNS = 3

/**
 * The catalogue grid: every work entry in curated order.
 *
 * - 1 / 2 / 3 columns at the spec breakpoints, equal-height cards per row.
 * - Card markup (cover, catalogue number, ticks, title, tagline, external
 *   action, detail link) comes from the shared WorkCard; the whole card
 *   navigates to the detail page without nesting interactive elements.
 * - Only the first card loads eagerly (above the fold on every viewport);
 *   the rest are lazy so off-screen covers never compete with the LCP.
 * - Scroll reveal: shared `Reveal` primitive, 40ms stagger across each row
 *   of up to three cards. SSR / no-JS / reduced motion show every card in
 *   place with no transform.
 */
export function WorkGrid({ entries }: WorkGridProps) {
  return (
    <ul className="mt-8 grid grid-cols-1 gap-6 md:mt-10 md:grid-cols-2 md:gap-7 lg:mt-12 lg:grid-cols-3 lg:gap-6 xl:gap-7">
      {entries.map((entry, index) => (
        <li key={entry.slug} className="flex">
          <Reveal className="flex w-full" delay={(index % WIDEST_COLUMNS) * MOTION.list.stagger}>
            <WorkCard work={entry} eager={index === 0} className="w-full" />
          </Reveal>
        </li>
      ))}
    </ul>
  )
}

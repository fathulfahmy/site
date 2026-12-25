import { WorkCard } from '@/components/WorkCard'
import { Reveal } from '@/components/motion'
import type { Work } from '@/content/work'
import { MOTION } from '@/lib/motion'

export interface WorkGridProps {
  entries: Work[]
}

const WIDEST_COLUMNS = 3

export function WorkGrid({ entries }: WorkGridProps) {
  return (
    <ul className="mt-8 grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2 lg:mt-10 lg:grid-cols-3 lg:gap-x-7">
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

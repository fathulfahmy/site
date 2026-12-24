import { createFileRoute } from '@tanstack/react-router'

import { seoDescriptions, siteTitles } from '@/content/site'
import { buildPageMeta } from '@/lib/seo'
import { WorkList } from '@/modules/work/list'

/**
 * `/work` — the full catalogue (spec §2.2): page header + a responsive grid
 * of all 25 entries in curated order. No filters, search or pagination.
 */
export const Route = createFileRoute('/work/')({
  head: () => ({
    ...buildPageMeta({
      title: siteTitles.page('Work'),
      description: seoDescriptions.work,
      path: '/work',
      image: '/og/work.png',
      type: 'website',
    }),
  }),
  component: WorkListPage,
})

function WorkListPage() {
  return <WorkList />
}

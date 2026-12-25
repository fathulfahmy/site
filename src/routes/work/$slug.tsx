import { createFileRoute, notFound } from '@tanstack/react-router'

import { siteTitles } from '@/content/site'
import { getWorkBySlug, workPath } from '@/content/work'
import { buildPageMeta, jsonLdScript } from '@/lib/seo'
import { absoluteUrl } from '@/lib/site-url'
import {
  WorkDetail,
  buildWorkJsonLd,
  workDetailTitle,
  workOgImagePath,
} from '@/modules/work/detail'

export const Route = createFileRoute('/work/$slug')({
  loader: ({ params }) => {
    const work = getWorkBySlug(params.slug)
    if (!work) throw notFound()
    return { work }
  },
  head: ({ loaderData }) => {
    const work = loaderData?.work
    if (!work) return {}

    const path = workPath(work.slug)
    return {
      ...buildPageMeta({
        title: workDetailTitle(work),
        description: work.summary,
        path,
        image: workOgImagePath(work.slug),
        imageAlt: siteTitles.workDetail(work.title),
        type: 'article',
      }),
      scripts: [jsonLdScript(buildWorkJsonLd(work, absoluteUrl(path)))],
    }
  },
  component: WorkDetailRoute,
})

function WorkDetailRoute() {
  const { work } = Route.useLoaderData()
  return <WorkDetail work={work} />
}

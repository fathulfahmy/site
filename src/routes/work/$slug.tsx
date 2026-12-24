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

/**
 * Work detail route `/work/$slug` (spec sections 2.3, 5.1 item 8, 6).
 *
 * The loader resolves the slug against the content registry; unknown slugs
 * throw `notFound()` so the root route's shared 404 page renders (with a 404
 * status on the server). `head()` builds the spec section 6 title, description,
 * canonical, OG/Twitter tags (og:type=article) and factual JSON-LD.
 */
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

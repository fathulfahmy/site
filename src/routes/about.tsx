import { createFileRoute } from '@tanstack/react-router'

import { seoDescriptions } from '@/content/site'
import { buildPageMeta } from '@/lib/seo'
import { AboutPage } from '@/modules/about'
import { aboutMeta } from '@/modules/about/constants/content'

export const Route = createFileRoute('/about')({
  head: () => ({
    ...buildPageMeta({
      title: aboutMeta.title,
      description: seoDescriptions.about,
      path: aboutMeta.path,
      image: aboutMeta.image,
      type: aboutMeta.type,
    }),
  }),
  component: AboutPage,
})

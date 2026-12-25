import { createFileRoute } from '@tanstack/react-router'

import { seoDescriptions, siteTitles } from '@/content/site'
import { buildPageMeta, jsonLdScript, personJsonLd } from '@/lib/seo'
import { HomePage } from '@/modules/home'

export const Route = createFileRoute('/')({
  head: () => ({
    ...buildPageMeta({
      title: siteTitles.home,
      description: seoDescriptions.home,
      path: '/',
      image: '/og/home.png',
      type: 'website',
    }),
    scripts: [jsonLdScript(personJsonLd())],
  }),
  component: HomePage,
})

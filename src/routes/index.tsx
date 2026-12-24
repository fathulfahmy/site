import { createFileRoute } from '@tanstack/react-router'

import { seoDescriptions } from '@/content/site'
import { buildPageMeta, jsonLdScript, personJsonLd } from '@/lib/seo'
import { HomePage } from '@/modules/home'

export const Route = createFileRoute('/')({
  head: () => ({
    ...buildPageMeta({
      title: 'Fathul Fahmy — Full Stack AI Engineer',
      description: seoDescriptions.home,
      path: '/',
      image: '/og/home.png',
      type: 'website',
    }),
    scripts: [jsonLdScript(personJsonLd())],
  }),
  component: HomePage,
})

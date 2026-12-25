import { createFileRoute } from '@tanstack/react-router'

import { seoDescriptions, siteTitles } from '@/content/site'
import { buildPageMeta } from '@/lib/seo'
import { ContactPage } from '@/modules/contact'

export const Route = createFileRoute('/contact')({
  head: () => ({
    ...buildPageMeta({
      title: siteTitles.page('Contact'),
      description: seoDescriptions.contact,
      path: '/contact',
      image: '/og/contact.png',
      type: 'website',
    }),
  }),
  component: ContactPage,
})

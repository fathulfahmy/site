import { createFileRoute } from '@tanstack/react-router'

import { seoDescriptions } from '@/content/site'
import { buildPageMeta } from '@/lib/seo'
import { ContactPage } from '@/modules/contact'

export const Route = createFileRoute('/contact')({
  head: () => ({
    ...buildPageMeta({
      title: 'Contact — Fathul Fahmy',
      description: seoDescriptions.contact,
      path: '/contact',
      image: '/og/contact.png',
      type: 'website',
    }),
  }),
  component: ContactPage,
})

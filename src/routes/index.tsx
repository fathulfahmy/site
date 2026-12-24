import { createFileRoute } from '@tanstack/react-router'

import { Home } from '@/modules/home/components/Home'

export const Route = createFileRoute('/')({
  component: Home,
})

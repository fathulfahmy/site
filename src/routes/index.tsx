import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [{ title: 'Fathul Fahmy — Full Stack AI Engineer' }],
  }),
  component: HomePage,
})

function HomePage() {
  return (
    <>
      <h1>Fathul Fahmy</h1>
      <p>Full Stack AI Engineer — Malaysia</p>
    </>
  )
}

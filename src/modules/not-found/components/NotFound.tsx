import { Link } from '@tanstack/react-router'
import { useEffect } from 'react'

import { ArrowRightIcon } from '@/components/icons'
import { Container } from '@/components/layout'
import { navItems, notFoundMeta } from '@/content/site'
import { buttonStyles } from '@/lib/styles'

export function NotFound() {
  useEffect(() => {
    document.title = notFoundMeta.title
  }, [])

  return (
    <section aria-labelledby="not-found-title" className="relative">
      <Container>
        <div className="flex flex-col items-start gap-5 border-b border-border py-16 md:py-24">
          <p className="text-sm font-medium text-muted">404</p>

          <h1 id="not-found-title" className="max-w-[14ch] text-display font-semibold text-text">
            Page not found
          </h1>

          <p className="max-w-[52ch] text-lede text-muted">
            The link may be old, or the page may have moved. Go back home or explore my work.
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <Link to="/" className={buttonStyles({ variant: 'primary' })}>
              Back to home
            </Link>
            <Link to="/work" className={buttonStyles({ variant: 'secondary' })}>
              See all projects
              <ArrowRightIcon className="arrow-nudge text-[0.9em]" />
            </Link>
          </div>
        </div>

        <div className="py-10">
          <p className="text-sm font-semibold text-text">Explore</p>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  to={item.href}
                  activeOptions={{ exact: item.href === '/' }}
                  className="group flex min-h-14 items-center justify-between gap-3 rounded-2xl border border-border bg-bg px-4 py-3 text-[0.95rem] font-medium text-text transition-colors duration-150 ease-out-soft hover:border-text hover:bg-subtle"
                >
                  {item.label}
                  <ArrowRightIcon className="arrow-nudge text-sm text-muted transition-colors group-hover:text-text" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  )
}

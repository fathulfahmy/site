import { Link } from '@tanstack/react-router'
import { useEffect } from 'react'

import { ArrowRightIcon } from '@/components/icons'
import { Container } from '@/components/layout'
import { navItems, notFoundMeta } from '@/content/site'
import { buttonStyles } from '@/lib/styles'

/**
 * Clean monochrome 404: small error label, bold sans headline, short
 * explanation, pill actions and a simple explore grid. Static and readable
 * without JS; renders inside the normal header / main / footer chrome.
 */
export function NotFound() {
  useEffect(() => {
    document.title = notFoundMeta.title
  }, [])

  return (
    <section aria-labelledby="not-found-title" className="relative">
      <Container>
        <div className="flex flex-col items-start gap-5 border-b border-border py-16 md:py-24">
          <p className="text-sm font-semibold text-muted">404 · Not found</p>

          <h1 id="not-found-title" className="max-w-[14ch] text-display font-semibold text-text">
            This page isn&rsquo;t here.
          </h1>

          <p className="max-w-[52ch] text-lede text-muted">
            The address may have changed or never existed. Head back home, or browse every project.
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <Link to="/" className={buttonStyles({ variant: 'primary' })}>
              Back to home
            </Link>
            <Link to="/work" className={buttonStyles({ variant: 'secondary' })}>
              Browse all work
              <ArrowRightIcon className="arrow-nudge text-[0.9em]" />
            </Link>
          </div>
        </div>

        <div className="py-10">
          <p className="text-sm font-semibold text-muted">Explore</p>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  to={item.href}
                  activeOptions={{ exact: item.href === '/' }}
                  className="group flex min-h-14 items-center justify-between gap-3 rounded-2xl border border-border bg-surface px-4 py-3 text-[0.95rem] font-semibold text-text transition-colors duration-150 ease-out-soft hover:border-border-strong hover:bg-surface-2"
                >
                  {item.label}
                  <ArrowRightIcon className="arrow-nudge text-sm text-muted" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  )
}

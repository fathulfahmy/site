import { Link } from '@tanstack/react-router'
import { useEffect } from 'react'

import { ArrowRightIcon } from '@/components/icons'
import { Container } from '@/components/layout'
import { navItems, notFoundMeta } from '@/content/site'
import { formatIndex } from '@/lib/format-index'
import { buttonStyles } from '@/lib/styles'

/**
 * Art-directed 404 ("Index" direction): mono error label, oversized serif 404
 * with an italic accent zero, one H1, a short explanation, primary links back
 * to Home and Work, and a compact index of all top-level pages. Static and
 * fully readable without JS; works in light and dark via semantic tokens.
 *
 * Wired as the root route's `notFoundComponent`, so it renders inside the
 * normal Header / <main id="main"> / Footer chrome.
 */
export function NotFound() {
  useEffect(() => {
    document.title = notFoundMeta.title
  }, [])

  return (
    <section aria-labelledby="not-found-title" className="relative overflow-hidden">
      <Container>
        <div className="grid grid-cols-1 gap-x-8 gap-y-6 border-b border-border py-14 md:py-20 lg:grid-cols-12 lg:py-24">
          <p className="font-mono text-mono font-semibold text-muted uppercase lg:col-span-3 lg:pt-4">
            <span className="text-accent-text">Error 404</span> / Not in the index
          </p>

          <div className="lg:col-span-9">
            <h1 id="not-found-title" className="font-serif text-text">
              <span
                aria-hidden="true"
                className="block overflow-hidden text-display leading-[0.82] tracking-[-0.03em]"
              >
                4<em className="text-accent-text italic">0</em>4
              </span>
              <span className="mt-5 block max-w-[18ch] text-h2 text-text">
                This page isn’t in the index.
              </span>
            </h1>

            <p className="mt-5 max-w-[52ch] text-lede text-muted">
              The address may have changed, or the entry was never catalogued. Head back to the
              start, or browse every numbered project.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/" className={buttonStyles({ variant: 'primary' })}>
                Back to home
              </Link>
              <Link to="/work" className={buttonStyles({ variant: 'secondary' })}>
                Browse all work
                <ArrowRightIcon className="arrow-nudge text-[0.9em]" />
              </Link>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-x-8 gap-y-4 py-10 lg:grid-cols-12">
          <p className="font-mono text-mono font-semibold text-muted uppercase lg:col-span-3">
            Try the index
          </p>
          <ul className="grid grid-cols-1 gap-x-8 border-t border-border sm:col-span-2 sm:grid-cols-2 lg:col-span-9 lg:grid-cols-4">
            {navItems.map((item, index) => (
              <li key={item.href} className="border-b border-border sm:border-b-0">
                <Link
                  to={item.href}
                  activeOptions={{ exact: item.href === '/' }}
                  className="group flex min-h-14 items-center justify-between gap-3 text-[1.05rem] font-medium text-text transition-colors duration-150 ease-out-soft hover:text-accent-text"
                >
                  <span className="flex items-baseline gap-3">
                    <span className="font-mono text-mono font-semibold text-muted tabular-nums">
                      {formatIndex(index)}
                    </span>
                    {item.label}
                  </span>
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

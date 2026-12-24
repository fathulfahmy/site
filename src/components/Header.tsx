import { Link, useRouterState } from '@tanstack/react-router'
import { type KeyboardEvent, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { navItems } from '@/content/site'
import { formatIndex } from '@/lib/format-index'

import { ThemeToggle } from './ThemeToggle'
import { ArrowRightIcon, CloseIcon, MenuIcon } from './icons'
import { Container } from './layout'

const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled])'

const navIndex = formatIndex

const navLinkClass =
  'relative inline-flex min-h-11 items-center rounded-full px-3 text-[0.95rem] font-medium text-muted transition-colors duration-150 ease-out-soft after:absolute after:bottom-1.5 after:left-1/2 after:h-0.5 after:w-4 after:-translate-x-1/2 after:rounded-full after:bg-accent after:opacity-0 after:transition-opacity after:duration-150 hover:text-text data-[status=active]:text-accent-text data-[status=active]:after:opacity-100 lg:px-4'

/**
 * Mobile "Menu" disclosure. Rendered with `key={pathname}` by Header, so any
 * route change remounts it closed — no effect-driven state reset needed.
 *
 * - Real button with visible "Menu" / "Close" label, aria-expanded, aria-controls
 * - Panel is a fixed, focus-trapped landmark (Tab wraps, Escape closes and
 *   returns focus to the button)
 * - Links are full-height (56px) targets; active page gets aria-current="page"
 *   from TanStack Router's <Link>
 */
function MobileMenu() {
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open) panelRef.current?.focus()
  }, [open])

  const closeAndReturnFocus = () => {
    setOpen(false)
    buttonRef.current?.focus()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      closeAndReturnFocus()
      return
    }
    if (event.key !== 'Tab') return

    const panel = panelRef.current
    if (!panel) return
    const focusable = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
    if (focusable.length === 0) return

    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    const active = document.activeElement

    if (event.shiftKey) {
      if (active === first || active === panel || !panel.contains(active)) {
        event.preventDefault()
        last.focus()
      }
    } else if (active === last || !panel.contains(active)) {
      event.preventDefault()
      first.focus()
    }
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        id="mobile-menu-button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((value) => !value)}
        className="hidden h-11 items-center gap-1.5 rounded-pill border border-border px-3 font-mono text-mono font-semibold text-text uppercase transition-colors duration-150 ease-out-soft hover:border-accent hover:text-accent-text max-md:js:inline-flex"
      >
        {open ? <CloseIcon className="text-base" /> : <MenuIcon className="text-base" />}
        <span>{open ? 'Close' : 'Menu'}</span>
      </button>

      {open
        ? createPortal(
            <div
              ref={panelRef}
              id="mobile-menu"
              tabIndex={-1}
              onKeyDown={handleKeyDown}
              className="fixed inset-x-0 top-16 bottom-0 z-30 overflow-y-auto border-t border-border bg-bg outline-none md:hidden"
            >
              <nav aria-label="Mobile" className="mx-auto w-full max-w-site px-5 py-4 sm:px-8">
                <ul className="flex flex-col">
                  {navItems.map((item, index) => (
                    <li key={item.href}>
                      <Link
                        to={item.href}
                        activeOptions={{ exact: item.href === '/' }}
                        onClick={() => setOpen(false)}
                        className="group flex min-h-14 items-center justify-between gap-4 border-b border-border font-serif text-[2rem] leading-none text-text transition-colors duration-150 ease-out-soft hover:text-accent-text data-[status=active]:text-accent-text"
                      >
                        <span>{item.label}</span>
                        <span className="flex items-center gap-3 font-mono text-mono font-semibold text-muted uppercase tabular-nums">
                          {navIndex(index)}
                          <ArrowRightIcon className="arrow-nudge text-sm" />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <p className="pt-6 font-mono text-mono font-semibold text-muted uppercase">
                  Full Stack AI Engineer · Malaysia
                </p>
              </nav>
            </div>,
            document.body,
          )
        : null}
    </>
  )
}

/**
 * Sticky site header (spec §2): wordmark → "/", desktop nav Home / Work / About
 * / Contact with accent + underline bar + aria-current="page" when active,
 * ThemeToggle, and a labelled Menu disclosure below md.
 *
 * Progressive enhancement: the inline head script adds `.js` to <html>. Without
 * JS the disclosure button is hidden and a stacked nav fallback stays visible
 * at small widths, so navigation never depends on JavaScript.
 */
export function Header() {
  const pathname = useRouterState({ select: (state) => state.location.pathname })

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/90 backdrop-blur-md supports-[backdrop-filter]:bg-bg/85">
      <Container className="flex h-16 items-center justify-between gap-2 sm:gap-4">
        <Link
          to="/"
          className="inline-flex min-h-11 shrink-0 items-center rounded-sm font-serif text-[1.4rem] leading-none tracking-[-0.01em] text-text sm:text-[1.6rem]"
        >
          Fathul&nbsp;<em className="text-accent-text italic">Fahmy</em>
        </Link>

        <div className="flex items-center gap-1 sm:gap-2">
          <nav aria-label="Primary" className="hidden items-center md:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                activeOptions={{ exact: item.href === '/' }}
                className={navLinkClass}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <span aria-hidden="true" className="mx-1 hidden h-5 w-px bg-border md:block" />

          <ThemeToggle />

          <MobileMenu key={pathname} />
        </div>
      </Container>

      {/*
        No-JS fallback: Menu cannot open without JavaScript, so show the links.
        Hidden whenever JS is available (`js:hidden`) and at desktop widths.
      */}
      <nav aria-label="Mobile" className="border-t border-border md:hidden js:hidden">
        <Container className="flex flex-col py-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              activeOptions={{ exact: item.href === '/' }}
              className="flex min-h-12 items-center justify-between border-b border-border py-2 text-base font-medium text-text last:border-b-0 data-[status=active]:text-accent-text"
            >
              <span>{item.label}</span>
              <ArrowRightIcon className="text-sm text-muted" />
            </Link>
          ))}
        </Container>
      </nav>
    </header>
  )
}

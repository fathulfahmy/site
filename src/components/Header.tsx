import { Link, useRouterState } from '@tanstack/react-router'
import { type KeyboardEvent, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { navItems } from '@/content/site'

import { ThemeToggle } from './ThemeToggle'
import { ArrowRightIcon, CloseIcon, MenuIcon } from './icons'
import { Container } from './layout'

const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled])'

const navLinkClass =
  'relative inline-flex min-h-11 items-center rounded-lg px-4 text-[0.9375rem] font-medium text-text transition-colors duration-150 ease-out-soft after:absolute after:bottom-1.5 after:left-1/2 after:h-0.5 after:w-5 after:-translate-x-1/2 after:rounded-full after:bg-brand after:opacity-0 after:transition-opacity after:duration-150 hover:bg-surface data-[status=active]:font-bold data-[status=active]:after:opacity-100'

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
        className="hidden h-11 items-center gap-2 rounded-lg border border-text bg-bg px-4 text-sm font-semibold text-text transition-colors duration-150 ease-out-soft hover:bg-surface max-md:js:inline-flex"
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
              className="fixed inset-x-0 top-18 bottom-0 z-30 overflow-y-auto border-t border-border bg-bg outline-none md:hidden"
            >
              <nav aria-label="Mobile" className="mx-auto w-full max-w-site px-5 py-4 sm:px-8">
                <ul className="flex flex-col">
                  {navItems.map((item) => (
                    <li key={item.href}>
                      <Link
                        to={item.href}
                        activeOptions={{ exact: item.href === '/' }}
                        onClick={() => setOpen(false)}
                        className="group flex min-h-14 items-center justify-between gap-4 border-b border-border text-2xl font-bold tracking-[-0.02em] text-text transition-colors duration-150 ease-out-soft hover:text-accent data-[status=active]:text-accent"
                      >
                        <span>{item.label}</span>
                        <ArrowRightIcon className="arrow-nudge text-base text-muted" />
                      </Link>
                    </li>
                  ))}
                </ul>
                <p className="pt-6 text-sm font-medium text-muted">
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

export function Header() {
  const pathname = useRouterState({ select: (state) => state.location.pathname })

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/95 backdrop-blur-md">
      <Container className="flex h-18 items-center justify-between gap-2 sm:gap-4">
        <Link
          to="/"
          className="inline-flex min-h-11 shrink-0 items-center rounded-lg text-xl font-extrabold tracking-[-0.035em] text-accent sm:text-[1.375rem]"
        >
          Fathul Fahmy
        </Link>

        <div className="flex items-center gap-1 sm:gap-2">
          <nav aria-label="Primary" className="hidden items-center gap-0.5 md:flex">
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

      <nav aria-label="Mobile" className="border-t border-border md:hidden js:hidden">
        <Container className="flex flex-col py-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              activeOptions={{ exact: item.href === '/' }}
              className="flex min-h-12 items-center justify-between border-b border-border py-2 text-base font-medium text-text last:border-b-0 data-[status=active]:font-bold data-[status=active]:text-accent"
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

import { Link, useRouterState } from '@tanstack/react-router'
import { type KeyboardEvent, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { navItems } from '@/content/site'

import { ThemeToggle } from './ThemeToggle'
import { CloseIcon, MenuIcon } from './icons'
import { Container } from './layout'

const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled])'

const navLinkClass =
  'group relative flex h-full items-center text-base font-medium text-text transition-colors duration-150 ease-out-soft after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-text after:opacity-0 after:transition-opacity after:duration-150 data-[status=active]:after:opacity-100'

const navPillClass =
  'rounded-xl px-3 py-2.5 leading-5 transition-colors duration-150 ease-out-soft group-hover:bg-subtle group-focus-visible:bg-subtle'

function MobileMenu() {
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    panelRef.current?.focus()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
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
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex size-11 items-center justify-center rounded-xl text-text transition-colors duration-150 ease-out-soft hover:bg-subtle motion-safe:active:scale-[0.96] md:hidden"
      >
        <MenuIcon className="text-[1.75rem]" />
      </button>

      {open
        ? createPortal(
            <>
              <div
                aria-hidden="true"
                onClick={closeAndReturnFocus}
                className="menu-overlay-in fixed inset-0 z-[999] bg-black/55"
              />
              <div
                ref={panelRef}
                id="mobile-menu"
                role="dialog"
                aria-modal="true"
                aria-label="Menu"
                tabIndex={-1}
                onKeyDown={handleKeyDown}
                className="menu-panel-in fixed top-0 right-0 z-[1000] h-full w-full overflow-y-auto bg-bg outline-none"
              >
                <div className="relative px-6 pt-20 pb-6">
                  <button
                    type="button"
                    onClick={closeAndReturnFocus}
                    aria-label="Close menu"
                    className="absolute top-[19px] right-[13px] inline-flex size-11 items-center justify-center rounded-xl text-text transition-colors duration-150 ease-out-soft hover:bg-subtle"
                  >
                    <CloseIcon className="text-[2rem]" />
                  </button>

                  <nav aria-label="Mobile" className="mb-10 border-b border-border pb-6">
                    <ul className="m-0 list-none py-4 pr-4 pl-4">
                      {navItems.map((item) => (
                        <li key={item.href} className="mt-8 first:mt-0">
                          <Link
                            to={item.href}
                            activeOptions={{ exact: item.href === '/' }}
                            onClick={() => setOpen(false)}
                            className="inline-flex min-h-11 items-center text-base leading-[1.375] font-normal text-text transition-colors duration-150 ease-out-soft hover:text-accent data-[status=active]:font-medium"
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </nav>

                  <p className="pl-4 text-sm font-medium text-muted">
                    Full Stack AI Engineer · Malaysia
                  </p>
                </div>
              </div>
            </>,
            document.body,
          )
        : null}
    </>
  )
}

export function Header() {
  const pathname = useRouterState({ select: (state) => state.location.pathname })

  return (
    <header className="sticky top-0 z-40 border-b border-border-soft bg-bg">
      <Container className="flex h-24 items-center justify-between gap-2 sm:gap-4">
        <Link to="/" className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg">
          <img
            src="/favicon.svg"
            alt=""
            width={30}
            height={30}
            aria-hidden="true"
            className="size-[30px] shrink-0"
          />
          <span className="text-lg font-medium tracking-[-0.01em] text-text">Fathul Fahmy</span>
        </Link>

        <div className="flex h-full items-center gap-1 md:gap-3">
          <nav aria-label="Primary" className="hidden h-full items-center gap-2 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                activeOptions={{ exact: item.href === '/' }}
                className={navLinkClass}
              >
                <span className={navPillClass}>{item.label}</span>
              </Link>
            ))}
          </nav>

          <ThemeToggle />

          <MobileMenu key={pathname} />
        </div>
      </Container>

      <nav aria-label="Mobile" className="border-t border-border-soft md:hidden js:hidden">
        <Container className="flex flex-col py-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              activeOptions={{ exact: item.href === '/' }}
              className="flex min-h-12 items-center border-b border-border py-2 text-base font-normal text-text last:border-b-0 data-[status=active]:font-medium"
            >
              {item.label}
            </Link>
          ))}
        </Container>
      </nav>
    </header>
  )
}

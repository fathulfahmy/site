import { Link } from '@tanstack/react-router'

import { navItems, site, socialLinks } from '@/content/site'

import { ExternalLink } from './ExternalLink'
import { ArrowRightIcon } from './icons'
import { Container } from './layout'

const footerLinkClass =
  'link-underline inline-flex min-h-11 items-center text-left text-sm font-medium text-muted transition-colors duration-150 ease-out-soft hover:text-text data-[status=active]:font-semibold data-[status=active]:text-text'

const footerHeadingClass = 'text-sm font-semibold text-text'

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <Container className="pt-12 pb-6 md:pt-16">
        <div className="flex flex-col gap-5 border-b border-border pb-10 md:flex-row md:items-end md:justify-between">
          <p className="max-w-xl text-[1.0625rem] leading-[1.55] text-text md:text-[1.125rem]">
            {site.footerLine}
          </p>
          <Link
            to="/contact"
            className="group inline-flex min-h-11 shrink-0 items-center gap-1.5 self-start rounded-md text-base font-medium text-text underline decoration-1 underline-offset-4 transition-colors duration-150 ease-out-soft hover:text-accent md:self-auto"
          >
            {site.hiringAsk}
            <ArrowRightIcon className="arrow-nudge text-[0.95em]" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-x-4 gap-y-9 sm:grid-cols-2 lg:grid-cols-12">
          <nav aria-label="Footer" className="lg:col-span-3">
            <p className={footerHeadingClass}>Explore</p>
            <ul className="mt-3 flex flex-col items-start">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    to={item.href}
                    activeOptions={{ exact: item.href === '/' }}
                    className={footerLinkClass}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-4 lg:col-start-5">
            <p className={footerHeadingClass}>Find me online</p>
            <ul className="mt-3 flex flex-col items-start">
              {socialLinks.map((link) => (
                <li key={link.href}>
                  <ExternalLink href={link.href} className="min-h-11 text-sm text-muted">
                    {link.label}
                  </ExternalLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3 lg:col-start-10">
            <p className={footerHeadingClass}>Get in touch</p>
            <ul className="mt-3 flex flex-col items-start">
              <li>
                <a href={`mailto:${site.email}`} className={footerLinkClass}>
                  {site.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-1.5 border-t border-border py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {site.name}
          </p>
          <p>
            {site.role} · {site.location}
          </p>
        </div>
      </Container>
    </footer>
  )
}

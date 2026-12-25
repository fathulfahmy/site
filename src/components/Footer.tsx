import { Link } from '@tanstack/react-router'

import { navItems, site, socialLinks } from '@/content/site'
import { cn } from '@/lib/cn'
import { buttonStyles } from '@/lib/styles'

import { ExternalLink } from './ExternalLink'
import { ArrowRightIcon } from './icons'
import { Container } from './layout'

const footerLinkClass =
  'link-underline inline-flex min-h-11 items-center text-left text-[0.95rem] text-muted transition-colors duration-150 ease-out-soft hover:text-text data-[status=active]:font-semibold data-[status=active]:text-text'

const footerHeadingClass = 'text-sm font-semibold text-text'

/**
 * Clean, simple footer: a monochrome contact panel with the quiet hiring ask,
 * then nav / socials / contact columns and a small legal row. Works without JS.
 */
export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-auto border-t border-border bg-bg">
      <Container className="pt-12 pb-6 md:pt-16">
        <div className="flex flex-col gap-6 rounded-panel bg-text px-7 py-9 text-bg md:flex-row md:items-center md:justify-between md:px-12 md:py-12">
          <div>
            <p className="text-sm font-medium opacity-70">{site.footerLine}</p>
            <p className="mt-2 max-w-xl text-h2 font-semibold tracking-[-0.03em]">
              {site.hiringAsk}
            </p>
          </div>
          <Link
            to="/contact"
            className={cn(
              buttonStyles({ variant: 'inverse', size: 'lg' }),
              'group shrink-0 self-start',
            )}
          >
            Get in touch
            <ArrowRightIcon className="arrow-nudge text-[0.95em]" />
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-8 border-t border-border py-10 sm:grid-cols-2 lg:grid-cols-12">
          <nav aria-label="Footer" className="lg:col-span-3">
            <p className={footerHeadingClass}>Explore the site</p>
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
                  <ExternalLink href={link.href} className="min-h-11 text-[0.95rem] text-muted">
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
              <li>
                <Link to="/contact" className={footerLinkClass}>
                  Contact page
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-1.5 border-t border-border py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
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

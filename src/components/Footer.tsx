import { Link } from '@tanstack/react-router'

import { navItems, site, socialLinks } from '@/content/site'
import { cn } from '@/lib/cn'
import { buttonStyles } from '@/lib/styles'

import { ExternalLink } from './ExternalLink'
import { ArrowRightIcon } from './icons'
import { Container } from './layout'

const footerLinkClass =
  'link-underline inline-flex min-h-11 items-center text-left text-sm font-medium text-muted transition-colors duration-150 ease-out-soft hover:text-text data-[status=active]:font-semibold data-[status=active]:text-accent'

const footerHeadingClass = 'text-sm font-bold text-text'

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <Container className="pt-12 pb-6 md:pt-16">
        <div className="brand-gradient flex flex-col gap-7 rounded-panel px-7 py-10 text-white shadow-[0_18px_40px_-24px_rgb(20_115_230/0.7)] md:flex-row md:items-center md:justify-between md:px-12 md:py-14">
          <div>
            <p className="max-w-lg text-base font-medium text-white/90">{site.footerLine}</p>
            <p className="mt-3 max-w-xl text-h2 font-bold text-white">{site.hiringAsk}</p>
          </div>
          <Link
            to="/contact"
            className={cn(
              buttonStyles({ variant: 'inverse', size: 'lg' }),
              'group shrink-0 self-start md:self-auto',
            )}
          >
            Let&rsquo;s talk
            <ArrowRightIcon className="arrow-nudge text-[0.95em]" />
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-9 border-t border-border pt-10 pb-4 sm:grid-cols-2 lg:grid-cols-12">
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

import { Link } from '@tanstack/react-router'

import { navItems, site, socialLinks } from '@/content/site'

import { ExternalLink } from './ExternalLink'
import { Grain } from './Grain'
import { ArrowRightIcon } from './icons'
import { Container } from './layout'

const footerLinkClass =
  'link-underline inline-flex min-h-11 items-center text-left text-[0.95rem] text-text hover:text-accent-text data-[status=active]:text-accent-text'

/**
 * Editorial footer / outro (spec §2.1, §5.1 #5):
 * giant clipped serif wordmark → quiet hiring ask → index nav, socials,
 * email → copyright. Works without JS; all links are real anchors/Links.
 */
export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="relative mt-auto overflow-hidden border-t border-border bg-bg">
      <Grain />
      <div className="relative">
        <Container className="pt-10 pb-3 md:pt-14">
          {/* Decorative outro wordmark; the accessible name is elsewhere in the footer. */}
          <div aria-hidden="true" className="overflow-hidden">
            <p className="-mb-[0.12em] block font-serif text-[clamp(2.5rem,14vw,12.5rem)] leading-[0.8] tracking-[-0.025em] whitespace-nowrap text-text">
              Fathul <em className="text-accent-text italic">Fahmy</em>
            </p>
          </div>
        </Container>

        <Container className="pb-6">
          <div className="flex flex-col gap-5 border-t border-border pt-10 md:flex-row md:items-center md:justify-between md:gap-10">
            <p className="max-w-md text-body text-muted">{site.footerLine}</p>
            <Link
              to="/contact"
              className="group inline-flex min-h-11 items-center gap-2.5 self-start font-serif text-[clamp(1.5rem,2.4vw,1.875rem)] leading-tight text-text italic underline decoration-accent decoration-1 underline-offset-[6px] transition-colors duration-150 ease-out-soft hover:text-accent-text md:self-auto"
            >
              {site.hiringAsk}
              <ArrowRightIcon className="arrow-nudge text-[0.8em] text-accent-text" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-8 border-t border-border py-10 sm:grid-cols-2 lg:grid-cols-12">
            <nav aria-label="Footer" className="lg:col-span-3">
              <p className="font-mono text-mono font-semibold text-muted uppercase">Index</p>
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
              <p className="font-mono text-mono font-semibold text-muted uppercase">Elsewhere</p>
              <ul className="mt-3 flex flex-col items-start">
                {socialLinks.map((link) => (
                  <li key={link.href}>
                    <ExternalLink href={link.href} className="min-h-11 text-[0.95rem]">
                      {link.label}
                    </ExternalLink>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-3 lg:col-start-10">
              <p className="font-mono text-mono font-semibold text-muted uppercase">Say hello</p>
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

          <div className="flex flex-col gap-1.5 border-t border-border py-6 font-mono text-mono font-medium text-muted uppercase sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {year} {site.name}
            </p>
            <p>
              {site.role} · {site.location}
            </p>
          </div>
        </Container>
      </div>
    </footer>
  )
}

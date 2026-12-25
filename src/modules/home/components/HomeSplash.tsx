import { Link } from '@tanstack/react-router'

import { ArrowRightIcon } from '@/components/icons'
import { Container } from '@/components/layout'
import { LineMaskReveal, Reveal } from '@/components/motion'
import { site } from '@/content/site'
import { cn } from '@/lib/cn'
import { MOTION } from '@/lib/motion'
import { buttonStyles } from '@/lib/styles'

import { homeSplash } from '../lib/home-model'

const WORDMARK_LINE = 'pb-[0.1em]'
const WORDMARK_MASK = '-mb-[0.1em]'

/**
 * Home hero — a bright, editorial Airbnb-Newsroom-style opening: small muted
 * eyebrow, oversized bold sans wordmark revealed line-by-line, a short
 * positioning statement and two pill CTAs. Fits comfortably above the fold
 * (including 360×640) and renders fully visible without JS.
 */
export function HomeSplash() {
  const lines = homeSplash.wordmark.map((line) => line.text)

  return (
    <section className="relative overflow-hidden border-b border-border bg-bg">
      <Container className="flex min-h-[82svh] flex-col pt-7 pb-10 sm:pt-10 sm:pb-12 lg:pt-14 lg:pb-16">
        <Reveal y={MOTION.hero.revealY}>
          <p className="flex items-center gap-2.5 text-sm font-medium text-muted">
            <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-text" />
            <span>{homeSplash.eyebrow}</span>
          </p>
        </Reveal>

        <div className="flex flex-1 flex-col justify-center py-8 sm:py-10 lg:grid lg:grid-cols-12 lg:items-end lg:gap-x-10 lg:py-8">
          <LineMaskReveal
            as="h1"
            ariaLabel={site.name}
            lines={lines}
            delay={MOTION.hero.stagger}
            stagger={MOTION.hero.stagger}
            className="text-display font-semibold text-text lg:col-span-8"
            lineClassName={WORDMARK_LINE}
            maskClassName={WORDMARK_MASK}
          />

          <div className="mt-7 sm:mt-9 lg:col-span-4 lg:mt-0 lg:pb-1">
            <Reveal y={MOTION.hero.revealY} delay={MOTION.hero.stagger * 2}>
              <p className="max-w-[34ch] text-lede text-muted lg:max-w-[32ch]">
                {homeSplash.positioning}
              </p>
            </Reveal>

            <Reveal
              y={MOTION.hero.revealY}
              delay={MOTION.hero.stagger * 3}
              className="mt-6 sm:mt-7"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                {homeSplash.ctas.map((cta) => (
                  <Link
                    key={cta.to}
                    to={cta.to}
                    className={buttonStyles({
                      variant: cta.variant,
                      size: 'lg',
                      className: cn('w-full sm:w-auto', cta.variant === 'primary' && 'group'),
                    })}
                  >
                    {cta.label}
                    {cta.variant === 'primary' ? (
                      <ArrowRightIcon className="arrow-nudge text-[0.95em]" />
                    ) : null}
                  </Link>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </Container>
    </section>
  )
}

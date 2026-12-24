import { Link } from '@tanstack/react-router'

import { Grain } from '@/components/Grain'
import { ArrowRightIcon } from '@/components/icons'
import { Container } from '@/components/layout'
import { LineMaskReveal, Reveal } from '@/components/motion'
import { site } from '@/content/site'
import { cn } from '@/lib/cn'
import { MOTION } from '@/lib/motion'
import { buttonStyles } from '@/lib/styles'

import { homeSplash } from '../lib/home-model'

/*
 * Line-mask descender fix: the display leading is 0.9, so the inner line gets
 * bottom padding (and the mask a matching negative margin) to keep descenders
 * like the italic "y" in Fahmy inside the clipped mask without changing the
 * visual line rhythm.
 */
const WORDMARK_LINE = 'pb-[0.2em]'
const WORDMARK_MASK = '-mb-[0.2em]'

/**
 * Home splash (spec §2.1, §5.1 #1): mono eyebrow, oversized Instrument Serif
 * wordmark with an italic accent on the final word revealed line-by-line from
 * clipped masks, the positioning line, and two internal CTAs. Fills ~85svh and
 * keeps both CTAs visible without scrolling on a 360×640 viewport.
 *
 * Server markup is fully visible: the shared motion primitives only animate
 * after hydration and never when reduced motion is requested. One soft accent
 * glow (token-driven) and subtle inline-SVG grain sit behind the content.
 */
export function HomeSplash() {
  const lines = homeSplash.wordmark.map((line) =>
    line.italic ? (
      <em key={line.text} className="text-accent-text italic">
        {line.text}
      </em>
    ) : (
      line.text
    ),
  )

  return (
    <section className="relative isolate overflow-hidden border-b border-border bg-bg">
      {/* One soft accent glow behind the hero (spec §5.1 #6). */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[2%] -left-[18%] h-[86%] w-[88%] max-w-[56rem] rounded-full blur-3xl sm:left-[-10%]"
        style={{ background: 'radial-gradient(closest-side, var(--glow), transparent 72%)' }}
      />
      <Grain />

      <Container className="relative flex min-h-[85svh] flex-col pt-6 pb-6 sm:pt-9 sm:pb-8 lg:pt-11 lg:pb-10">
        <Reveal y={MOTION.hero.revealY}>
          <p className="flex items-center gap-2.5 font-mono text-mono font-semibold text-muted uppercase">
            <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-accent" />
            <span>{homeSplash.eyebrow}</span>
          </p>
        </Reveal>

        <div className="flex flex-1 flex-col justify-center py-7 sm:py-9 lg:grid lg:grid-cols-12 lg:items-end lg:gap-x-8 lg:py-8">
          <LineMaskReveal
            as="h1"
            ariaLabel={site.name}
            lines={lines}
            delay={MOTION.hero.stagger}
            stagger={MOTION.hero.stagger}
            className="font-serif text-display text-text lg:col-span-7"
            lineClassName={WORDMARK_LINE}
            maskClassName={WORDMARK_MASK}
          />

          <div className="mt-6 sm:mt-8 lg:col-span-5 lg:mt-0 lg:pb-2">
            <Reveal y={MOTION.hero.revealY} delay={MOTION.hero.stagger * 2}>
              <p className="max-w-[36ch] text-lede text-muted lg:max-w-[34ch]">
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

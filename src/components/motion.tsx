import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { Fragment, type ReactNode, useRef } from 'react'

import { cn } from '@/lib/cn'
import { useHydrated, useMediaQuery } from '@/lib/hooks'
import { MOTION } from '@/lib/motion'

/*
 * Named motion primitives (see src/lib/motion.ts for the full vocabulary).
 * All of them render fully visible, transform-free markup during SSR and on
 * the hydration pass. Motion is enabled only after hydration AND only when
 * the visitor has not requested reduced motion.
 */

export interface RevealProps {
  children: ReactNode
  className?: string
  /** Stagger delay in seconds, e.g. `index * MOTION.list.stagger`. */
  delay?: number
  /** Fraction of the element visible before revealing (default 0.15). */
  amount?: number
  /** Vertical rise in px. Defaults to the 24px section reveal; hero blocks pass 16px. */
  y?: number
}

/**
 * Motion effect 2 — scroll-reveal. `whileInView` once: opacity 0 → 1 and
 * y 24px → 0 over 500ms ease-out. Renders a plain <div> (no wrapper height).
 * Without JS or with reduced motion the children are simply visible.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  amount = MOTION.reveal.viewportAmount,
  y = MOTION.reveal.y,
}: RevealProps) {
  const hydrated = useHydrated()
  const reduceMotion = useReducedMotion()
  const animate = hydrated && reduceMotion === false

  return (
    <motion.div
      className={className}
      initial={animate ? { opacity: 0, y } : false}
      whileInView={animate ? { opacity: 1, y: 0 } : undefined}
      viewport={animate ? { once: true, amount } : undefined}
      transition={{ duration: MOTION.reveal.duration, ease: MOTION.easeOut, delay }}
    >
      {children}
    </motion.div>
  )
}

export interface LineMaskRevealProps {
  /** One entry per visual line. Each line gets its own clipped mask. */
  lines: ReactNode[]
  /** Wrapper element; use `h1` for the hero. Defaults to `div`. */
  as?: 'h1' | 'h2' | 'p' | 'div' | 'span'
  className?: string
  /** Applied to each animated line (typography classes usually live here). */
  lineClassName?: string
  /** Extra classes for each overflow mask. */
  maskClassName?: string
  /** Initial delay in seconds. */
  delay?: number
  /** Delay between lines in seconds (default 80ms). */
  stagger?: number
  /** Optional accessible name for the wrapper (e.g. the unsplit site name). */
  ariaLabel?: string
}

/**
 * Motion effect 1 — hero-line-mask. Each line rises 100% from a clipped
 * overflow-hidden mask over 600ms with an 80ms stagger. Reduced motion and
 * no-JS show the lines in place with no transform. The mask has no height
 * constraint in CSS, so text is never hidden by it.
 */
export function LineMaskReveal({
  lines,
  as: Tag = 'div',
  className,
  lineClassName,
  maskClassName,
  delay = 0,
  stagger = MOTION.hero.stagger,
  ariaLabel,
}: LineMaskRevealProps) {
  const hydrated = useHydrated()
  const reduceMotion = useReducedMotion()
  const animate = hydrated && reduceMotion === false

  return (
    <Tag className={className} aria-label={ariaLabel}>
      {lines.map((line, index) => (
        <Fragment key={index}>
          {/* Text-node space keeps the raw H1 readable as "Fathul Fahmy". */}
          {index > 0 ? ' ' : null}
          <span
            // Static list of lines; order never changes at runtime.
            className={cn('block overflow-hidden pr-[0.08em]', maskClassName)}
          >
            <motion.span
              className={cn('block', lineClassName)}
              initial={animate ? { y: MOTION.hero.rise } : false}
              animate={animate ? { y: MOTION.hero.rest } : undefined}
              transition={{
                duration: MOTION.hero.duration,
                ease: MOTION.easeOut,
                delay: delay + index * stagger,
              }}
            >
              {line}
            </motion.span>
          </span>
        </Fragment>
      ))}
    </Tag>
  )
}

export interface ParallaxCoverProps {
  children: ReactNode
  /** Wrapper classes (size/rounding/clipping). Give it the cover's height. */
  className?: string
  /** Half-range as a percentage of cover height. Default ±6%. */
  range?: number
}

/**
 * Motion effect 4 — featured-parallax. Desktop-only (≥1024px) ±6% y-parallax
 * driven by scroll progress, with a 1.14 overscan scale so edges never show.
 * Disabled under reduced motion, on touch/tablet widths, and until hydrated;
 * in that state it renders children flat with no inline style. Put the cover
 * <img> (with h-full w-full object-cover) as children inside an aspect-ratio
 * or fixed-height wrapper.
 */
export function ParallaxCover({
  children,
  className,
  range = MOTION.parallax.range,
}: ParallaxCoverProps) {
  const ref = useRef<HTMLDivElement>(null)
  const hydrated = useHydrated()
  const reduceMotion = useReducedMotion()
  const desktop = useMediaQuery(`(min-width: ${MOTION.parallax.minWidth}px)`)
  const enabled = hydrated && reduceMotion === false && desktop

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })
  const y = useTransform(scrollYProgress, [0, 1], [`-${range}%`, `${range}%`])

  return (
    <div ref={ref} className={cn('overflow-hidden', className)}>
      <motion.div
        className="h-full w-full"
        style={enabled ? { y, scale: MOTION.parallax.overscanScale } : undefined}
      >
        {children}
      </motion.div>
    </div>
  )
}

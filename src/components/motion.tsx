import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { Fragment, type ReactNode, useRef } from 'react'

import { cn } from '@/lib/cn'
import { useHydrated, useMediaQuery } from '@/lib/hooks'
import { MOTION } from '@/lib/motion'

export interface RevealProps {
  children: ReactNode
  className?: string

  delay?: number

  amount?: number

  y?: number
}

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
  lines: ReactNode[]

  as?: 'h1' | 'h2' | 'p' | 'div' | 'span'
  className?: string

  lineClassName?: string

  maskClassName?: string

  delay?: number

  stagger?: number

  ariaLabel?: string
}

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
          {index > 0 ? ' ' : null}
          <span className={cn('block overflow-hidden pr-[0.08em]', maskClassName)}>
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

  className?: string

  range?: number
}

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

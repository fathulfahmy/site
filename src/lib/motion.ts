/**
 * Named motion vocabulary (spec §5.1, §5.5). The site uses at most eight named
 * effects; pages compose these primitives instead of improvising new ones.
 *
 * 1. hero-line-mask      LineMaskReveal — lines rise 100% from a clipped mask (600ms, 80ms stagger)
 * 2. scroll-reveal       Reveal — whileInView once, opacity + y 24 → 0 (500ms)
 * 3. cover-hover         CSS group-hover: image scale 1 → 1.03, stronger border, arrow nudge (300ms)
 * 4. featured-parallax   ParallaxCover — desktop-only ±6% y-parallax on featured covers
 * 5. link-arrow-micro    CSS `.link-underline` slide + `.arrow-nudge` (≤150ms)
 * 6. theme-knob          ThemeToggle knob slide (200ms), instant under reduced motion
 * 7. copy-label-morph    CSS `.label-morph` for "Copy" → "Copied" style label swaps (contact page)
 *
 * Progressive enhancement: primitives render plain, fully visible markup during
 * SSR and only enable motion after hydration, and only when the visitor has not
 * asked for reduced motion (`MotionConfig reducedMotion="user"` + useReducedMotion).
 */
export const MOTION = {
  easeOut: [0.22, 1, 0.36, 1] as [number, number, number, number],
  hero: {
    duration: 0.6,
    stagger: 0.08,
    /** Lines start one full mask-height below and rise to 0. */
    rise: '100%',
    rest: '0%',
    /** Splash text blocks (eyebrow, positioning line, CTAs) rise 16px, not 24px. */
    revealY: 16,
  },
  reveal: {
    duration: 0.5,
    y: 24,
    /** 40ms stagger for list cards (Reveal delay={index * MOTION.list.stagger}). */
    viewportAmount: 0.15,
  },
  list: {
    stagger: 0.04,
  },
  hover: {
    durationMs: 300,
    imageScale: 1.04,
  },
  parallax: {
    /** ±6% of cover height, desktop (≥1024px) only. */
    range: 6,
    minWidth: 1024,
    overscanScale: 1.14,
  },
  micro: {
    durationMs: 150,
  },
  themeKnob: {
    durationMs: 200,
  },
  copyLabel: {
    durationMs: 200,
  },
} as const

export const MOTION_EFFECTS = [
  'hero-line-mask',
  'scroll-reveal',
  'cover-hover',
  'featured-parallax',
  'link-arrow-micro',
  'theme-knob',
  'copy-label-morph',
] as const

export type MotionEffect = (typeof MOTION_EFFECTS)[number]

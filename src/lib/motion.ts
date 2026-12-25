export const MOTION = {
  easeOut: [0.22, 1, 0.36, 1] as [number, number, number, number],
  hero: {
    duration: 0.6,
    stagger: 0.08,

    rise: '100%',
    rest: '0%',

    revealY: 16,
  },
  reveal: {
    duration: 0.5,
    y: 24,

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

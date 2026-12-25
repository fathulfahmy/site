import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

function iconDefaults(props: IconProps) {
  return {
    viewBox: '0 0 24 24',
    width: '1em',
    height: '1em',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    focusable: false,
    ...props,
  }
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <svg {...iconDefaults(props)}>
      <path d="M4 12h15" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  )
}

/** External-link glyph: box with an arrow leaving the top-right corner. */
export function ArrowUpRightIcon(props: IconProps) {
  return (
    <svg {...iconDefaults(props)}>
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </svg>
  )
}

export function MenuIcon(props: IconProps) {
  return (
    <svg {...iconDefaults(props)}>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </svg>
  )
}

export function CloseIcon(props: IconProps) {
  return (
    <svg {...iconDefaults(props)}>
      <path d="m6 6 12 12" />
      <path d="M18 6 6 18" />
    </svg>
  )
}

export function SunIcon(props: IconProps) {
  return (
    <svg {...iconDefaults(props)}>
      <circle cx="12" cy="12" r="3.75" />
      <path d="M12 2.5v2" />
      <path d="M12 19.5v2" />
      <path d="M4.6 4.6 6 6" />
      <path d="m18 18 1.4 1.4" />
      <path d="M2.5 12h2" />
      <path d="M19.5 12h2" />
      <path d="M4.6 19.4 6 18" />
      <path d="m18 6 1.4-1.4" />
    </svg>
  )
}

export function MoonIcon(props: IconProps) {
  return (
    <svg {...iconDefaults(props)}>
      <path d="M20 14.2A8.2 8.2 0 0 1 9.8 4a8.2 8.2 0 1 0 10.2 10.2Z" />
    </svg>
  )
}

export function CheckIcon(props: IconProps) {
  return (
    <svg {...iconDefaults(props)}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  )
}

export function CopyIcon(props: IconProps) {
  return (
    <svg {...iconDefaults(props)}>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5" />
    </svg>
  )
}

/** Envelope glyph for the mailto action. Decorative (aria-hidden). */
export function MailIcon(props: IconProps) {
  return (
    <svg {...iconDefaults(props)}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.5 7.5 8.5 6 8.5-6" />
    </svg>
  )
}

/** Alert glyph for inline error/error-summary panels. Decorative (aria-hidden). */
export function AlertIcon(props: IconProps) {
  return (
    <svg {...iconDefaults(props)}>
      <path d="M12 3.5 21.5 20h-19L12 3.5Z" />
      <path d="M12 10v4.5" />
      <path d="M12 17.25h.01" />
    </svg>
  )
}

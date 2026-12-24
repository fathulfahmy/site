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

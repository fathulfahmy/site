import { cn } from './cn.ts'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost'
export type ButtonSize = 'sm' | 'md' | 'lg'

const BUTTON_BASE =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-pill font-sans font-medium leading-none transition-colors duration-150 ease-out-soft disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50'

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-accent-contrast hover:bg-accent-strong active:bg-accent-strong',
  secondary:
    'border border-border bg-transparent text-text hover:border-accent hover:bg-surface hover:text-accent-text active:border-accent',
  ghost: 'bg-transparent text-text hover:bg-surface-2 hover:text-text active:bg-surface-2',
}

const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: 'px-4 text-[0.9375rem]',
  md: 'px-6 text-base',
  lg: 'px-7 text-[1.0625rem]',
}

/** Pill button / link classes shared by Button and pill-styled ExternalLink. */
export function buttonStyles(options?: {
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
}): string {
  const { variant = 'primary', size = 'md', className } = options ?? {}
  return cn(BUTTON_BASE, BUTTON_VARIANTS[variant], BUTTON_SIZES[size], className)
}

/** Inline text link (underlined so it never relies on color alone). */
export const inlineLinkStyles =
  'inline-flex items-center gap-1 rounded-sm font-medium text-accent-text underline decoration-accent/50 underline-offset-4 transition-colors duration-150 ease-out-soft hover:text-accent-strong hover:decoration-accent'

/** Subtle underline that slides in on hover/focus (motion effect: link-arrow-micro). */
export const slideLinkStyles = 'link-underline'

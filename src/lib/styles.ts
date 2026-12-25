import { cn } from './cn.ts'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'inverse'
export type ButtonSize = 'sm' | 'md' | 'lg'

const BUTTON_BASE =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-pill font-sans font-semibold leading-none transition-colors duration-150 ease-out-soft disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50'

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-text text-bg hover:bg-zinc-700 active:bg-zinc-800 dark:hover:bg-zinc-200 dark:active:bg-zinc-300',
  secondary:
    'border border-border-strong bg-bg text-text hover:border-text hover:bg-surface active:bg-surface-2',
  ghost: 'bg-transparent text-text hover:bg-surface-2 active:bg-surface-2',
  inverse: 'bg-bg text-text hover:bg-surface-2 active:bg-surface',
}

const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: 'px-4 text-[0.875rem]',
  md: 'px-6 text-[0.95rem]',
  lg: 'px-7 text-base',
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
  'inline-flex items-center gap-1.5 rounded-sm font-semibold text-text underline decoration-border-strong decoration-1 underline-offset-4 transition-colors duration-150 ease-out-soft hover:text-muted hover:decoration-text'

/** Subtle underline that slides in on hover/focus (motion effect: link-arrow-micro). */
export const slideLinkStyles = 'link-underline'

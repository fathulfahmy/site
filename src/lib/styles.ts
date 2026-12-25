import { cn } from './cn.ts'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'inverse'
export type ButtonSize = 'sm' | 'md' | 'lg'

const BUTTON_BASE =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-lg font-sans text-base font-semibold leading-none transition-[background-color,border-color,color,filter,box-shadow] duration-150 ease-out-soft disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50'

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'brand-gradient text-on-accent shadow-[0_1px_2px_rgb(0_0_0/0.12)] hover:brightness-95 active:brightness-90',
  secondary: 'border border-text bg-bg text-text hover:bg-surface active:bg-surface-2',
  ghost: 'bg-transparent text-text hover:bg-surface active:bg-surface-2',
  inverse: 'bg-bg text-text hover:bg-surface-2 active:bg-surface-2',
}

const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: 'px-4 text-sm',
  md: 'px-6 text-base',
  lg: 'px-7 text-base',
}

export function buttonStyles(options?: {
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
}): string {
  const { variant = 'primary', size = 'md', className } = options ?? {}
  return cn(BUTTON_BASE, BUTTON_VARIANTS[variant], BUTTON_SIZES[size], className)
}

export const inlineLinkStyles =
  'inline-flex items-center gap-1.5 rounded-sm font-semibold underline decoration-border-strong decoration-1 underline-offset-4 transition-colors duration-150 ease-out-soft hover:text-accent hover:decoration-current'

export const slideLinkStyles = 'link-underline'

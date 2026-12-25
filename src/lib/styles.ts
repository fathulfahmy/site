import { cn } from './cn.ts'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost'
export type ButtonSize = 'sm' | 'md' | 'lg'

const BUTTON_BASE =
  'inline-flex items-center justify-center gap-2 rounded-xl font-sans leading-[1.125rem] font-medium transition-[background-color,border-color,color,transform] duration-200 ease-out-soft motion-safe:hover:scale-[1.04] motion-safe:active:scale-[0.96] disabled:scale-100 disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:scale-100 aria-disabled:cursor-not-allowed aria-disabled:opacity-50'

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-brand-gradient border-0 text-on-brand hover:brightness-95 active:brightness-90',
  secondary: 'border border-text bg-bg text-text hover:bg-subtle active:bg-surface-2',
  ghost: 'border border-transparent bg-transparent text-text hover:bg-subtle active:bg-surface-2',
}

const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: 'px-5 py-3 text-sm',
  md: 'px-6 py-3.5 text-sm',
  lg: 'px-7 py-3.5 text-base',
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
  'inline-flex items-center gap-1.5 rounded-sm font-medium underline decoration-1 underline-offset-4 transition-colors duration-150 ease-out-soft hover:text-accent hover:decoration-current'

export const slideLinkStyles = 'link-underline'

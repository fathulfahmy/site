import { cn } from '@/lib/cn'
import { setTheme, useTheme } from '@/lib/theme'

import { MoonIcon, SunIcon } from './icons'

export interface ThemeToggleProps {
  className?: string
}

/**
 * Real <button> toggling light/dark. Light is the default; the choice is
 * persisted in localStorage('theme') and applied by the root bootstrap script
 * before paint. Accessible name reflects the action; aria-pressed exposes the
 * current state; the knob position gives a visible non-colour pressed state.
 * Motion: knob slide 200ms (effect 6), instant under prefers-reduced-motion.
 */
export function ThemeToggle({ className }: ThemeToggleProps) {
  const theme = useTheme()
  const isDark = theme === 'dark'
  const label = isDark ? 'Switch to light theme' : 'Switch to dark theme'

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label={label}
      title={label}
      aria-pressed={isDark}
      className={cn(
        'inline-flex h-11 w-12 items-center justify-center rounded-pill text-text transition-colors duration-150 ease-out-soft hover:bg-surface-2',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="relative flex h-6 w-11 items-center rounded-pill border border-border bg-surface-2"
      >
        <SunIcon className="absolute top-1/2 left-1 -translate-y-1/2 text-[0.6875rem] text-muted" />
        <MoonIcon className="absolute top-1/2 right-1 -translate-y-1/2 text-[0.6875rem] text-muted" />
        <span
          className="absolute top-1/2 left-0 h-[1.125rem] w-[1.125rem] rounded-full bg-accent transition-transform duration-200 ease-out-soft motion-reduce:transition-none"
          style={{ transform: `translate(${isDark ? '22px' : '2px'}, -50%)` }}
        />
      </span>
    </button>
  )
}

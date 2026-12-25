import { cn } from '@/lib/cn'
import { setTheme, useTheme } from '@/lib/theme'

import { MoonIcon, SunIcon } from './icons'

export interface ThemeToggleProps {
  className?: string
}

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
        'inline-flex size-11 items-center justify-center rounded-full border border-border bg-bg text-text transition-colors duration-150 ease-out-soft hover:border-text hover:bg-surface',
        className,
      )}
    >
      {isDark ? <SunIcon className="text-[1.15rem]" /> : <MoonIcon className="text-[1.15rem]" />}
    </button>
  )
}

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
        'inline-flex size-11 items-center justify-center rounded-xl text-text transition-[background-color,transform] duration-200 ease-out-soft hover:bg-subtle motion-safe:active:scale-[0.96]',
        className,
      )}
    >
      {isDark ? <SunIcon className="text-[1.05rem]" /> : <MoonIcon className="text-[1.05rem]" />}
    </button>
  )
}

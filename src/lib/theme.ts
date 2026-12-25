import { useSyncExternalStore } from 'react'

export const THEME_STORAGE_KEY = 'theme'

export const THEME_COLORS = {
  light: '#ffffff',
  dark: '#0a0a0a',
} as const

export type Theme = keyof typeof THEME_COLORS

export function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark'
}

/**
 * Blocking inline script placed in <head> (via root route head().scripts).
 * Runs before first paint: marks the document as JS-capable (`js` class, used
 * by the progressive-enhancement header nav), applies the persisted `dark`
 * class, and syncs `color-scheme` + `<meta name="theme-color">`.
 * Light is the default; only an explicit stored "dark" enables dark mode.
 */
export const THEME_BOOTSTRAP_SCRIPT = `(function(){var r=document.documentElement;r.classList.add('js');try{var t=localStorage.getItem('${THEME_STORAGE_KEY}')==='dark'?'dark':'light';r.classList.toggle('dark',t==='dark');r.style.colorScheme=t;var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t==='dark'?'${THEME_COLORS.dark}':'${THEME_COLORS.light}')}catch(e){}})();`

/** Applies a theme to the document (class, color-scheme and theme-color meta). */
export function applyTheme(theme: Theme, root: HTMLElement = document.documentElement): void {
  root.classList.toggle('dark', theme === 'dark')
  root.style.colorScheme = theme
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', THEME_COLORS[theme])
}

const listeners = new Set<() => void>()

function emitThemeChange(): void {
  for (const listener of listeners) listener()
}

/** Persists and applies a theme, then notifies subscribed components. */
export function setTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    // Storage can be unavailable (private mode, blocked cookies); theme still applies.
  }
  applyTheme(theme)
  emitThemeChange()
}

function subscribeTheme(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getThemeSnapshot(): Theme {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

function getServerThemeSnapshot(): Theme {
  // Prerendered HTML is always light; the bootstrap script has already set the
  // real class before hydration, and useSyncExternalStore re-reads it after.
  return 'light'
}

/** Reads the theme actually applied to <html>, hydration-safely. */
export function useTheme(): Theme {
  return useSyncExternalStore(subscribeTheme, getThemeSnapshot, getServerThemeSnapshot)
}

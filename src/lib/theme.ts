import { useSyncExternalStore } from 'react'

export const THEME_STORAGE_KEY = 'theme'

export const THEME_COLORS = {
  light: '#ffffff',
  dark: '#121212',
} as const

export type Theme = keyof typeof THEME_COLORS

export function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark'
}

export const THEME_BOOTSTRAP_SCRIPT = `(function(){var r=document.documentElement;r.classList.add('js');try{var t=localStorage.getItem('${THEME_STORAGE_KEY}')==='dark'?'dark':'light';r.classList.toggle('dark',t==='dark');r.style.colorScheme=t;var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t==='dark'?'${THEME_COLORS.dark}':'${THEME_COLORS.light}')}catch(e){}})();`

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

function persistTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    return
  }
}

export function setTheme(theme: Theme): void {
  persistTheme(theme)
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
  return 'light'
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribeTheme, getThemeSnapshot, getServerThemeSnapshot)
}

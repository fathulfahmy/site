import { useCallback, useSyncExternalStore } from 'react'

const noopSubscribe = () => () => {}

/**
 * False during SSR and the hydration pass, true afterwards.
 * Used to keep prerendered HTML free of motion-initial styles (no opacity:0
 * baked into the static output) while still animating once JS is running.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  )
}

/** Subscribes to a CSS media query; returns false on the server. */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      const mediaQueryList = window.matchMedia(query)
      mediaQueryList.addEventListener('change', onStoreChange)
      return () => mediaQueryList.removeEventListener('change', onStoreChange)
    },
    [query],
  )
  const getSnapshot = useCallback(() => window.matchMedia(query).matches, [query])
  return useSyncExternalStore(subscribe, getSnapshot, () => false)
}

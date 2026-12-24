import { cn } from '@/lib/cn'

const GRAIN_SVG =
  "<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/></filter><rect width='160' height='160' filter='url(#n)'/></svg>"

const GRAIN_URL = `url("data:image/svg+xml,${encodeURIComponent(GRAIN_SVG)}")`

/**
 * Optional inline-SVG grain (zero network cost) for the hero and footer only.
 * 3–4% opacity. Put inside a `relative overflow-hidden` parent; content that
 * must sit above it needs `relative`.
 */
export function Grain({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 bg-repeat opacity-[0.035] dark:opacity-[0.045]',
        className,
      )}
      style={{ backgroundImage: GRAIN_URL }}
    />
  )
}

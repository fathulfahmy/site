/**
 * Skip link — first focusable element in <body>. Visually hidden until it
 * receives keyboard focus, then pinned top-left above the sticky header.
 * Target is `<main id="main" tabIndex={-1}>` in the root layout.
 */
export function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-pill focus:bg-accent focus:px-5 focus:py-3 focus:font-medium focus:text-accent-contrast"
    >
      Skip to content
    </a>
  )
}

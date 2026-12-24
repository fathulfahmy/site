import geistLatinUrl from '@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?url'
import jetbrainsMonoLatinUrl from '@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2?url'
import instrumentSerifLatinUrl from '@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2?url'
import { HeadContent, Outlet, Scripts, createRootRoute } from '@tanstack/react-router'
import { MotionConfig } from 'motion/react'
import type { ReactNode } from 'react'

import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { SkipLink } from '@/components/SkipLink'
import { seoDescriptions } from '@/content/site'
import { THEME_BOOTSTRAP_SCRIPT, THEME_COLORS } from '@/lib/theme'
import { NotFound } from '@/modules/not-found'
import appCss from '@/styles/globals.css?url'

const DEFAULT_TITLE = 'Fathul Fahmy — Full Stack AI Engineer'
const NOT_FOUND_TITLE = 'Page not found — Fathul Fahmy'
const NOT_FOUND_DESCRIPTION =
  "The page you were looking for isn't in the index. Browse Fathul Fahmy's work or head back home."

export const Route = createRootRoute({
  head: ({ matches }) => {
    // Also cover 404s at the document head level: an unmatched URL (or a route
    // that throws notFound()) gets a not-found title + description in the
    // prerendered/server HTML, not just after the client effect in NotFound.
    const isNotFound = matches.some((match) => match._notFound || match.status === 'notFound')
    return {
      meta: [
        { charSet: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'color-scheme', content: 'light dark' },
        // Updated before paint by the bootstrap script and by ThemeToggle.
        { name: 'theme-color', content: THEME_COLORS.light },
        // Fallbacks only; matched page routes provide their own title/description.
        { title: isNotFound ? NOT_FOUND_TITLE : DEFAULT_TITLE },
        { name: 'description', content: isNotFound ? NOT_FOUND_DESCRIPTION : seoDescriptions.home },
      ],
      links: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        // Preload the latin woff2 files of the three self-hosted families.
        {
          rel: 'preload',
          href: geistLatinUrl,
          as: 'font',
          type: 'font/woff2',
          crossOrigin: 'anonymous',
        },
        {
          rel: 'preload',
          href: instrumentSerifLatinUrl,
          as: 'font',
          type: 'font/woff2',
          crossOrigin: 'anonymous',
        },
        {
          rel: 'preload',
          href: jetbrainsMonoLatinUrl,
          as: 'font',
          type: 'font/woff2',
          crossOrigin: 'anonymous',
        },
        { rel: 'stylesheet', href: appCss },
      ],
      // Blocking inline script: applies persisted theme + JS marker before paint.
      scripts: [{ children: THEME_BOOTSTRAP_SCRIPT }],
    }
  },
  shellComponent: RootShell,
  component: RootLayout,
  notFoundComponent: NotFound,
})

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}

/**
 * App chrome shared by every route (including 404): skip link → Header →
 * <main id="main"> (each page owns its single h1) → Footer. MotionConfig
 * `reducedMotion="user"` makes Motion respect prefers-reduced-motion globally;
 * the motion primitives additionally gate animation on hydration.
 */
function RootLayout() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-svh flex-col">
        <SkipLink />
        <Header />
        <main id="main" tabIndex={-1} className="flex-1">
          <Outlet />
        </main>
        <Footer />
      </div>
    </MotionConfig>
  )
}

import figtreeLatinUrl from '@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2?url'
import { HeadContent, Outlet, Scripts, createRootRoute } from '@tanstack/react-router'
import { MotionConfig } from 'motion/react'
import type { ReactNode } from 'react'

import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { SkipLink } from '@/components/SkipLink'
import { notFoundMeta, seoDescriptions, siteTitles } from '@/content/site'
import { THEME_BOOTSTRAP_SCRIPT, THEME_COLORS } from '@/lib/theme'
import { NotFound } from '@/modules/not-found'
import appCss from '@/styles/globals.css?url'

const DEFAULT_TITLE = siteTitles.home

export const Route = createRootRoute({
  head: ({ matches }) => {
    const isNotFound = matches.some((match) => match._notFound || match.status === 'notFound')
    return {
      meta: [
        { charSet: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'color-scheme', content: 'light dark' },

        { name: 'theme-color', content: THEME_COLORS.light },

        { title: isNotFound ? notFoundMeta.title : DEFAULT_TITLE },
        {
          name: 'description',
          content: isNotFound ? notFoundMeta.description : seoDescriptions.home,
        },
      ],
      links: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },

        {
          rel: 'preload',
          href: figtreeLatinUrl,
          as: 'font',
          type: 'font/woff2',
          crossOrigin: 'anonymous',
        },
        { rel: 'stylesheet', href: appCss },
      ],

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

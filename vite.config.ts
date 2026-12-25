import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { type Plugin, defineConfig, loadEnv } from 'vite'

import { workEntries } from './src/content/work.ts'
import { normalizeOrigin } from './src/lib/absolute-url.ts'
import { buildRobotsTxt, normalizeSitemapXml } from './src/lib/discovery.ts'

/**
 * Writes the deployed discovery files after TanStack Start has prerendered and
 * emitted its sitemap:
 * - sitemap.xml is normalised to canonical, unique `<loc>` URLs (no `/work/`
 *   duplicate alongside `/work`).
 * - robots.txt points at the absolute sitemap URL for the configured origin
 *   (the static public/robots.txt only carries the allow rules).
 */
function discoveryFilesPlugin(siteUrl: string): Plugin {
  return {
    name: 'portfolio:discovery-files',
    apply: 'build',
    enforce: 'post',
    buildApp: {
      order: 'post',
      async handler(builder) {
        const root = builder.config.root
        const configuredOutDir = builder.config.environments?.client?.build?.outDir
        const outDir = configuredOutDir ?? path.join(builder.config.build.outDir, 'client')
        const clientDir = path.isAbsolute(outDir) ? outDir : path.resolve(root, outDir)

        const sitemapPath = path.join(clientDir, 'sitemap.xml')
        if (existsSync(sitemapPath)) {
          const sitemap = readFileSync(sitemapPath, 'utf8')
          writeFileSync(sitemapPath, normalizeSitemapXml(sitemap))
        }
        writeFileSync(path.join(clientDir, 'robots.txt'), buildRobotsTxt(siteUrl))
      },
    },
  }
}

const LOCAL_SITE_URL = 'http://localhost:3000'
const PRODUCTION_SITE_URL = 'https://fathulfahmy.com'

export default defineConfig(({ command, mode }) => {
  // `loadEnv(..., '')` reads shell env plus .env / .env.local (shell wins).
  // Build-time origin. It drives the sitemap/robots host and the client/SSR
  // value of `import.meta.env.SITE_URL` (canonical URLs, absolute OG image
  // URLs, JSON-LD). An explicit `SITE_URL` (shell or `.env.local`) wins; when
  // unset, local dev uses localhost and production builds use the live domain.
  const env = loadEnv(mode, process.cwd(), '')
  const configuredSiteUrl = (process.env.SITE_URL ?? env.SITE_URL)?.trim()
  const siteUrl = configuredSiteUrl
    ? normalizeOrigin(configuredSiteUrl)
    : command === 'build'
      ? PRODUCTION_SITE_URL
      : LOCAL_SITE_URL

  return {
    define: {
      'import.meta.env.SITE_URL': JSON.stringify(siteUrl),
    },
    plugins: [
      cloudflare({ viteEnvironment: { name: 'ssr' } }),
      tanstackStart({
        prerender: {
          enabled: true,
          crawlLinks: true,
          failOnError: true,
        },
        // Every work detail URL is prerendered deterministically from the content registry;
        // `/`, `/work`, `/about` and `/contact` are auto-discovered from the file routes.
        pages: workEntries.map((entry) => ({
          path: `/work/${entry.slug}`,
          prerender: { enabled: true, outputPath: `/work/${entry.slug}/index.html` },
        })),
        sitemap: {
          enabled: true,
          host: siteUrl,
          outputPath: 'sitemap.xml',
        },
      }),
      viteReact(),
      tailwindcss(),
      discoveryFilesPlugin(siteUrl),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  }
})

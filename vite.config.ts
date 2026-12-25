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

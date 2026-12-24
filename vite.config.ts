import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

import { workEntries } from './src/content/work.ts'

// Build-time origin. It drives the sitemap host and the client/SSR value of
// `import.meta.env.SITE_URL` (canonical URLs, absolute OG image URLs, JSON-LD).
// `SITE_URL` is the only origin source; the default is for local development only.
const siteUrl = process.env.SITE_URL || 'http://localhost:3000'

export default defineConfig({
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
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})

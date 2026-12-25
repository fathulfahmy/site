# Site

Personal portfolio of Fathul Fahmy, a Full Stack AI Engineer in Malaysia. Built with TanStack Start (React 19), Tailwind CSS v4 and an Airbnb Newsroom-inspired design system (Figtree type, soft rounded cards and controls, white and warm grey surfaces, blue accent), statically prerendered and deployed to Cloudflare Workers.

## Requirements

- Node 26 (the build scripts run TypeScript directly via Node's native type stripping)
- pnpm 12

## Quick start

```bash
pnpm install
pnpm dev
```

The dev server runs at `http://localhost:3000` (or the next free port Vite prints).

Copy `.env.example` to `.env.local` if you want to override the site origin or supply EmailJS credentials locally. `.env.local` and other `.env*` files are git-ignored. Shell environment variables take precedence over `.env.local` values.

## Scripts

| Script                              | What it does                                                                                                                                                                         |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm dev`                          | Start the Vite/TanStack Start dev server.                                                                                                                                            |
| `pnpm og`                           | Generate every visual asset: Open Graph share plates, work covers and a fallback portrait if the photo is missing (see below). `pnpm og -- --force` rewrites hand-placed assets too. |
| `pnpm build`                        | `pnpm og && vite build && tsc -b` — generate images, build and prerender the site into `dist/client`, then type-check.                                                               |
| `pnpm preview`                      | Serve the production build locally to check the prerendered HTML.                                                                                                                    |
| `pnpm lint` / `pnpm lint:fix`       | Run ESLint (scripts and Vite config included).                                                                                                                                       |
| `pnpm format` / `pnpm format:check` | Format or check with Prettier.                                                                                                                                                       |
| `pnpm deploy`                       | `pnpm build && wrangler deploy` — build and deploy to Cloudflare Workers.                                                                                                            |

## Environment variables

| Variable                   | Where                                                            | Purpose                                                                                                                                                                                                                       |
| -------------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SITE_URL`                 | Build time (local shell/`.env.local`, Cloudflare Workers Builds) | The public origin of the deployment. Local dev defaults to `http://localhost:3000`; production builds default to `https://fathulfahmy.com`. Set it explicitly to override (e.g. a workers.dev host or another custom domain). |
| `VITE_EMAILJS_SERVICE_ID`  | Build time                                                       | EmailJS service ID for the contact form. Optional.                                                                                                                                                                            |
| `VITE_EMAILJS_TEMPLATE_ID` | Build time                                                       | EmailJS template ID. Optional.                                                                                                                                                                                                |
| `VITE_EMAILJS_PUBLIC_KEY`  | Build time                                                       | EmailJS public key. Optional.                                                                                                                                                                                                 |

`SITE_URL` is the single origin override. `vite.config.ts` reads it with Vite's `loadEnv(mode, process.cwd(), '')`, so shell env and `.env.local` both work (shell env wins), and normalises trailing slashes. When unset, local dev falls back to `http://localhost:3000` and production builds fall back to `https://fathulfahmy.com`. It is injected into app code as `import.meta.env.SITE_URL` (canonical URLs, absolute OG image URLs, JSON-LD) and used as the sitemap/robots host.

The contact form always keeps its fallback path: the plaintext email address and a prefilled `mailto:` link remain visible even when EmailJS variables are missing, left as placeholders, or the SDK/network fails.

## Build, prerender and discovery files

- **Static prerender**: TanStack Start prerenders `/`, `/work`, `/about`, `/contact` from the file routes, plus every work detail page. The 25 `/work/<slug>` entries are listed explicitly in `vite.config.ts` from `workEntries` (`src/content/work.ts`) and written to `dist/client/work/<slug>/index.html`. Prerendering fails the build on error. The final output is 29 HTML pages.
- **Sitemap**: generated by TanStack Start's built-in sitemap support with `host` set from `SITE_URL`, then normalised by the small `portfolio:discovery-files` build plugin: canonical paths (no trailing slash except `/`) and duplicate `<loc>` entries removed. `dist/client/sitemap.xml` ends up with exactly 29 unique URLs, including `/work` (never a second `/work/`), with `pages.json` beside it.
- **Robots**: `public/robots.txt` carries the static allow rules; the same build plugin writes `dist/client/robots.txt` with the absolute `Sitemap: <SITE_URL>/sitemap.xml` line for the configured origin.
- **Outputs**: prerendered HTML and static assets live in `dist/client/`; the generated Cloudflare Worker config lives in `dist/` and is consumed by `wrangler deploy`.

To verify the origin is wired correctly, build with a test value and inspect the sitemap host:

```bash
SITE_URL=https://your-origin.example/ pnpm build
grep -o '<loc>[^<]*</loc>' dist/client/sitemap.xml | head -n 3
cat dist/client/robots.txt
```

Rebuild without `SITE_URL` (or with the real origin) before deploying; `dist/` is git-ignored.

## Build-time images (`scripts/generate-og.ts`)

All share images, covers and the portrait are rendered deterministically from one Airbnb Newsroom-inspired design system - white and warm grey surfaces, near-black ink, blue accents, Figtree sans typography and simple familiar action icons in soft blue tiles - using `satori` → `@resvg/resvg-js` → PNG. The portrait PNG is converted to JPEG with `sharp` (a devDependency used only by this build script). Fonts are the real Fontsource files in `node_modules`; nothing is fetched at build time and no system fonts are used.

| Output                                                       | Size           | Notes                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------------------------------------------------ | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `public/og/home.png`, `work.png`, `about.png`, `contact.png` | 1200×630       | Share cards for the static pages.                                                                                                                                                                                                                                                                                                                                                                                               |
| `public/og/work-<slug>.png`                                  | 1200×630       | Share card per work entry (25), with kind and path-only URL line.                                                                                                                                                                                                                                                                                                                                                               |
| `public/images/work/<slug>.png`                              | 1200×800 (3:2) | Icon-only placeholder covers: one centered blue app-style icon tile per project, mapped per slug (USB stick, crescent moon, Kintone mark, keyboard, split keyboard, Windows, Linux Tux, jack-in-the-box, notebook, graduation cap, GitHub, pose keypoints, Catppuccin cat, mosque, wind, exchange arrows, top bar, health robot, Google Sheets, face scan, people, money, business building); no text, header or footer chrome. |
| `public/linkedin/banner.png`                                 | 1584×396       | LinkedIn profile banner: flat warm-grey field, right-aligned monotone wordmark, then email, website and GitHub handle rows with blue icons. The left side stays clear for the profile photo.                                                                                                                                                                                                                                    |
| `public/linkedin/website-cover.png`, `github-cover.png`      | 1200×630       | Icon-only LinkedIn Featured covers using the same centered blue app-style icon tile as the work covers.                                                                                                                                                                                                                                                                                                                         |
| `public/images/me.jpg`                                       | 800×1000 (4:5) | Committed portrait photo (hand-placed; falls back to the "FF" monogram placeholder when missing).                                                                                                                                                                                                                                                                                                                               |
| `public/favicon.svg`                                         | SVG            | Hand-written "FF" monogram tile, committed.                                                                                                                                                                                                                                                                                                                                                                                     |

There is no deployment host in any generated image: OG and cover footers use path-only lines such as `/work/kintool`.

### Placeholder and swap policy

- `public/og/` and `public/images/work/` are git-ignored and regenerated by `pnpm og` / `pnpm build`; a fresh checkout always gets all 29 OG plates and 25 covers. `public/linkedin/` (banner and two Featured covers) is generated by the same script.
- `public/images/me.jpg` is the committed portrait photo (a real photo hand-placed over the generated monogram placeholder); `public/favicon.svg` is a committed placeholder. The portrait is only regenerated by `pnpm og` when missing or when it still matches the last placeholder the script generated. A real photo is preserved by later builds.
- To swap in a real portrait or cover, overwrite the file at the same path. A hand-placed file is preserved by later builds. For covers, run `pnpm og -- --force` whenever you want to recreate the generated placeholders (this overwrites hand-placed covers too).
- Placeholder and drafted-copy code paths are marked `TODO(placeholder)` in `scripts/generate-og.ts` (covers and portrait), `public/favicon.svg`, `src/content/site.ts` (positioning line, footer line, bio, descriptions/intros), `src/modules/about/constants/content.ts` (drafted About copy) and `.env.example` (EmailJS IDs). Each `src/content/work/*.md` body also starts with a `REVIEW(copy)` comment flag for Fathul's review; the markdown renderer strips pure HTML comments.

## Project structure

```text
public/
  favicon.svg          # placeholder "FF" monogram tile
  robots.txt           # static crawl rules (dist copy gets the absolute Sitemap URL at build time)
  images/me.jpg        # portrait photo (committed, 800×1000 4:5)
  og/                  # generated OG plates (git-ignored)
  images/work/         # generated work covers (git-ignored)
scripts/
  generate-og.ts       # satori + resvg + sharp asset pipeline
src/
  routes/              # TanStack Start file routes (thin: head, loader, component)
  components/          # shared UI + icons
  content/             # site.ts, experience.ts, work.ts, work/*.md
  styles/globals.css   # Tailwind import, @theme tokens, Airbnb palette, base styles
  modules/             # feature modules: home, work, about, contact, not-found
    about/             # components/ + constants/content.ts (About copy + metadata)
    contact/           # components/ + lib/ (clipboard, emailjs, mailto, validation)
    home/              # components/ + lib/home-model.ts
    work/              # list/ and detail/ (components + pure view/meta helpers)
  lib/                 # shared helpers (absolute-url, site-url, discovery, seo, markdown, motion, theme, styles, format-index, hooks, cn)
  router.tsx           # router setup
vite.config.ts         # Cloudflare + TanStack Start prerender, sitemap, SITE_URL define, discovery-file plugin
wrangler.jsonc         # Worker name, entry point, compatibility flags; no routes
```

Feature modules are scoped to that feature and use only the subfolders they need (`components/`, `lib/`, `constants/`); pure helpers that only one module uses live in that module's `lib/` (e.g. `modules/contact/lib/`), while cross-cutting helpers live in top-level `src/lib/`. Shared UI lives in `src/components/`, and copy/data lives in `src/content/` or a module's `constants/`. The `@/` alias points to `src/`.

## Deployment

Deployed with Cloudflare Workers Builds (Git integration). No GitHub Actions workflow or repository secrets are needed.

1. In the Cloudflare dashboard, go to **Workers & Pages → Create application → GitHub** and select this repository.
2. Use Worker name `site` (must match `name` in `wrangler.jsonc`), production branch `master`, build command `pnpm build`, and deploy command `npx wrangler deploy`.
3. `SITE_URL` is optional: production builds (`pnpm build`) default to `https://fathulfahmy.com`. Add `SITE_URL` to the build environment variables only to deploy on a different origin, and add the optional `VITE_EMAILJS_*` variables for the contact form.
4. Cloudflare builds and deploys on every push to `master`. `wrangler.jsonc` declares no custom-domain routes; a custom domain is attached separately in Cloudflare if one is available.

Local verification of the prerendered output: `pnpm build && pnpm preview`, then check that every route (including all `/work/<slug>` pages) returns 200, an unknown slug shows the 404 page, and the HTML source contains the expected title, description, canonical, Open Graph and Twitter tags.

## License

Distributed under the MIT License.

# Portfolio Site — Specification

> Status: **agreed** (grilling complete, Dec 2026). This is the implementation contract for rebuilding `fathulfahmy.com` as a static-prerendered portfolio on Cloudflare Workers.
> Fresh build: no content or code from previous commits/stashes is reused; the existing scaffold is the starting point only.
>
> **Design update (Dec 2026):** the visual direction in §5.1–§5.4 was superseded by the implemented Airbnb Newsroom–inspired system — one sans family (Figtree), the Airbnb Newsroom palette and tokens, a blue-gradient primary action with black/white secondary actions, 12px control radius, 16px cards and 24px panels, 3:2 work covers (1200×800), static 96px header on all breakpoints, an 84rem container, 48px mobile / 80px desktop section rhythm, 2px `#ddd` section rules, and no shadows or tinted surfaces. The header now follows Newsroom: text wordmark, desktop nav with header-bottom active underline, bare icon theme toggle, and an icon-only hamburger (`aria-label`, `aria-expanded`) opening a full-screen panel with overlay, which supersedes the visible “Menu” label requirement in §2. Work entries are sorted newest first by project date, with ongoing work first, and use icon-only placeholder covers. Keep the original §5 notes for historical context only; treat the tokens in `src/styles/globals.css` as the source of truth.

---

## 1. Goals

Priority order (decided):

1. **Credibility / awareness** — visitors quickly learn who Fathul Fahmy is and what he builds.
2. **Usage** — visitors go use the things he has built (websites, npm package, VS Code extension, source repos).
3. **Hiring** — visitors reach out for work. Present, but never the loudest message.

Primary audience: anyone evaluating Fathul Fahmy as an engineer (recruiters, hiring managers, peers, open-source users). The site must be usable with zero guesswork by visitors roughly **5 to 50 years old**: obvious navigation, obvious reading order, obvious interactive targets.

**Non-goals for v1:** blog, newsletter, guestbook, CMS, database, comments, i18n (English only), resume PDF, analytics beyond Cloudflare Web Analytics (optional), contact-form CAPTCHA.

---

## 2. Information architecture & routes

| Route | Page | Contents |
| --- | --- | --- |
| `/` | Home | Splash (name, role, positioning line, CTAs) → Selected work (3 featured) → Footer (with hiring ask) |
| `/work` | Work list | Intro + responsive grid of **all** projects (25 entries) |
| `/work/$slug` | Work detail | Title, tagline, meta, primary action, source link, cover, markdown case study |
| `/about` | About | Photo, bio, experience timeline, skills strip |
| `/contact` | Contact | Form (email, subject, body) + always-visible direct email fallback + socials |
| `*` | Not found | 404 with links to Home and Work |

Navigation: **Home / Work / About / Contact** + light/dark toggle. Sticky header, wordmark "Fathul Fahmy" linking to `/`. On small screens a clearly labelled **Menu** disclosure button (visible label, focus-trapped, closes on Escape/route change, `aria-expanded`). No hamburger icon without a label, no hidden navigation patterns.

### 2.1 Home (`/`)

- **Splash**: eyebrow `Full Stack AI Engineer · Malaysia` (mono), H1 name in display type, one positioning line (drafted copy, editable), primary CTA **"Explore my work" → `/work`**, secondary **"About me" → `/about`**.
- **Selected work**: heading + the 3 `featured: true` entries as cards. Each card: cover image, title, tagline, primary action button (opens new tab), and links to its detail page.
- **Footer**: short line, hiring ask as a quiet link ("Want to work together? → `/contact`"), nav links, GitHub, LinkedIn, email, copyright.
- No hiring banner above the fold, no stats counters, no carousel.

### 2.2 Work list (`/work`)

- H1 "Work", one-line intro, then grid of every entry in curated order (featured first, then table order below). No filters, no search, no pagination.
- Card: cover (16:10), title, tagline, primary action button, link to detail. Whole card navigates to detail; the action button is a separate real link (no nested interactive elements).

### 2.3 Work detail (`/work/$slug`)

- Back link "← All work".
- Header: title, tagline, meta row (language, topics/tags).
- **Primary action button first** (external links open a new tab), with secondary **"View source on GitHub"** when a repo exists.
- Cover image, then markdown body rendered via `marked` inside Tailwind Typography `prose`.
- Unknown slug → 404 (route `notFound`).

### 2.4 About (`/about`)

- H1 "About", portrait photo (placeholder until real photo supplied — alt text present), 2–3 paragraph bio (drafted from public facts, editable), experience timeline, compact skills strip (languages, frontend, backend, mobile, data, DevOps, tools — from the GitHub profile).
- No resume PDF button in v1.

Experience entries (real, as provided):

| Role | Organisation | Period |
| --- | --- | --- |
| AI Engineer | DHL IT Services | 2026 – Present |
| Full Stack AI Engineer | AsiaQuest | 2025 – 2026 |
| Software Engineer | Freelance / Open Source | 2023 – Present |
| Full Stack Developer | Webby | 2023 |

### 2.5 Contact (`/contact`)

- H1 "Contact", one intro line, then the form and the direct email block.
- Fields: **Your email** (`type=email`, required, valid format), **Subject** (required, 3–120 chars), **Message** (`textarea`, required, 10–2000 chars). Visible labels, never placeholder-only. No name field — sender's email is the reply address.
- Hidden honeypot field (`company`, `tabIndex={-1}`, `autoComplete="off"`, visually hidden). Filled → silently treated as success, nothing sent.
- States: idle → sending (button disabled, label "Sending…") → success (inline confirmation with `aria-live="polite"`) → error (inline alert explaining what happened; typed values preserved).
- **Direct email is always visible below the form** — `contact@fathulfahmy.com`, a copy-to-clipboard button with confirmation feedback, and a `mailto:` link whose subject/body are prefilled from the current form values (URL-encoded).

**EmailJS contract**

- SDK: `@emailjs/browser` (latest, `5.0.3` at time of writing). Dynamically imported only when the contact form loads/submits; never part of the initial bundle for other pages.
- Config via build-time env vars only (set in Cloudflare Workers Builds; local `.env.local` git-ignored):
  `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, `VITE_EMAILJS_PUBLIC_KEY`.
- Send: `emailjs.send(serviceId, templateId, { email, subject, message }, { publicKey })` (or `emailjs.init({ publicKey })` then `send`). Template must map `{{email}}` → Reply-To, `{{subject}}`, `{{message}}`. Destination: `contact@fathulfahmy.com`.
- **Fallback is universal**: missing/placeholder env vars, SDK load failure, network error, rate limit (1 req/sec), or JS disabled → the page still shows the plaintext email address and prefilled `mailto:`. No CAPTCHA in v1; honeypot only. No visitor data sent to EmailJS before submit.

---

## 3. Content model (TypeScript + Markdown only)

No database, no CMS, no runtime calls to GitHub or other APIs. All content lives in `src/content/` and is imported at build time.

```
src/content/
  site.ts              # name, role, email, socials, nav, positioning line
  experience.ts        # timeline entries + skills groups
  work.ts              # Work[] registry (all structured fields)
  work/
    aio-usb-drive.md   # markdown body per project
    ...                # one .md per slug
```

### 3.1 Work entry

```ts
type ActionKind = 'website' | 'npm' | 'marketplace' | 'source'

interface Work {
  slug: string
  title: string
  tagline: string        // one short line for cards
  summary: string        // 1–2 sentences; used for meta description
  kind: ActionKind       // icon + fallback wording
  language?: string      // primary language from GitHub
  topics: string[]       // tags shown on detail page
  featured: boolean      // exactly 3 true
  action: { label: string; href: string; kind: ActionKind }
  sourceUrl?: string     // GitHub repo
  cover: string          // /images/work/<slug>.png (placeholder for now)
  gallery?: { src: string; alt: string }[]
}
// body is loaded from src/content/work/<slug>.md
```

### 3.2 Action labels

Rule: the primary action label states **what the visitor gets**, using familiar platform wording — never "Use it!", "Click here", "Learn more".

| Destination | Wording convention | Opens |
| --- | --- | --- |
| Live website (incl. GitHub Pages showcase) | Authored verb phrase: e.g. "Test your keyboard", "Build your rescue USB", "Install in VS Code" | New tab |
| npm package | **"Install from npm"** (links to the npm page) | New tab |
| VS Code Marketplace | **"Install in VS Code"** (links to the Marketplace listing) | New tab |
| GitHub repo / template | **"View source on GitHub"** / **"Use this template on GitHub"** | New tab |
| Fallback if no label authored | `kind: website` → "Visit website"; `npm` → "Install from npm"; `marketplace` → "Install in VS Code"; `source` → "View source on GitHub" | New tab |

All external action links: `target="_blank" rel="noopener noreferrer"`, external-link icon, and visually-hidden "(opens in new tab)" text. Detail pages always add a quieter secondary "View source on GitHub" link when `sourceUrl` exists.

### 3.3 Initial Work set — all 25 public projects

Excluded from Work: the `site` repo itself and the `fathulfahmy` profile README repo. Sources: `github.com/fathulfahmy/<slug>`; data mirrors the GitHub public metadata.

| # | Slug | Language | Primary action (href) | Featured |
| --- | --- | --- | --- | --- |
| 1 | `aio-usb-drive` | — | **Build your rescue USB** → `https://fathulfahmy.github.io/aio-usb-drive/` | ★ |
| 2 | `lunarkeymap` | — | **Install in VS Code** → `https://marketplace.visualstudio.com/items?itemName=fathulfahmy.lunarkeymap` | ★ |
| 3 | `kintool` | JavaScript | **Install from npm** → `https://www.npmjs.com/package/kintool` | ★ |
| 4 | `min-keyboard-tester` | HTML | **Test your keyboard** → `https://fathulfahmy.github.io/min-keyboard-tester/` | |
| 5 | `corne-keyboard` | — | **Flash your Corne keyboard** → `https://fathulfahmy.github.io/corne-keyboard/` | |
| 6 | `dotfiles-wsl` | Vim Script | **Set up your WSL terminal** → `https://fathulfahmy.github.io/dotfiles-wsl/` | |
| 7 | `dotfiles-linux` | Lua | **Browse the Linux dotfiles** → `https://fathulfahmy.github.io/dotfiles-linux/` | |
| 8 | `js-mini-projects` | CSS | **Browse the mini projects** → `https://fathulfahmy.github.io/js-mini-projects/` | |
| 9 | `roadmapsh-fullstack` | JavaScript | **Follow the full-stack path** → `https://fathulfahmy.github.io/roadmapsh-fullstack/` | |
| 10 | `university-courses` | C++ | **Browse the coursework** → `https://fathulfahmy.github.io/university-courses/` | |
| 11 | `github-template` | — | **Use this template on GitHub** → repo | |
| 12 | `pose-detection` | Python | View source on GitHub | |
| 13 | `yaml` | Just | View source on GitHub | |
| 14 | `urusmasjid` | PHP | View source on GitHub | |
| 15 | `the-breathing-app` | LLVM | View source on GitHub | |
| 16 | `the-barter-app` | TypeScript | View source on GitHub | |
| 17 | `the-barter-app-backend` | PHP | View source on GitHub | |
| 18 | `minbar` | HTML | View source on GitHub | |
| 19 | `medical-imaging-agent` | Python | View source on GitHub | |
| 20 | `google-doc-sheet-bypass` | Python | View source on GitHub | |
| 21 | `face-recognition` | Python | View source on GitHub | |
| 22 | `event-management-system` | PHP | View source on GitHub | |
| 23 | `debt-collector` | Java | View source on GitHub | |
| 24 | `css` | CSS | View source on GitHub | |
| 25 | `corporate-website-cms` | PHP | View source on GitHub | |

> The 25 rows above are the complete v1 Work set (every public repo except `site` and the `fathulfahmy` profile repo). Each gets a Markdown body drafted from its GitHub description/topics/stack (problem → what it is → how to use/install → stack → links), flagged for Fathul's review. Users can add/reorder/remove entries by editing `work.ts` + the `.md` file only.

### 3.4 Placeholders (clearly marked `TODO(placeholder)` in code)

- Portrait photo: `/images/me.jpg` placeholder graphic with correct dimensions; real photo swapped by replacing one file.
- Work covers: generated placeholder covers per slug (project name + monogram, same visual system as final covers); real covers swapped by replacing files.
- Favicon: placeholder "FF" monogram SVG (`public/favicon.svg`).
- Bio and positioning line: drafted by the implementer from the GitHub profile; Fathul reviews/edits.
- EmailJS IDs: absent/placeholder until provided; the fallback path is always visible regardless.
- **Not placeholder:** experience timeline (real, above) and contact email `contact@fathulfahmy.com` (real).

---

## 4. Technical architecture

Base: existing Vite 8 + React 19 + TanStack Router file routes + Tailwind v4 scaffold, upgraded to **TanStack Start static prerendering** on Cloudflare Workers with the official Cloudflare Vite plugin.

### 4.1 Stack (verified latest, Dec 2026)

| Concern | Package | Version | Notes |
| --- | --- | --- | --- |
| App framework | `@tanstack/react-start` | 1.170.3 | peer `vite >= 8`, React 18/19 |
| Router | `@tanstack/react-router` | ^1.171 (resolved ~1.172) | file routes under `src/routes/` |
| Hosting plugin | `@cloudflare/vite-plugin` | 2.2.3 | generates deploy config from `wrangler.jsonc` |
| Styling | `tailwindcss` + `@tailwindcss/vite` | ^4.3.5 | plus `@tailwindcss/typography` 0.5.20 for prose |
| Animation | `motion` | 15.0.3 | import from `motion/react`; **not GSAP** |
| Markdown | `marked` | 18.4.4 | trusted repo-local markdown; GFM tables/lists |
| Contact | `@emailjs/browser` | 5.0.3 | lazy-loaded |
| Fonts | `@fontsource-variable/geist`, `@fontsource/instrument-serif`, `@fontsource-variable/jetbrains-mono` | 5.3.1 | self-hosted, open source (SIL OFL) |
| OG images | `satori` + `@resvg/resvg-js` | 0.67.1 / 2.6.2 | build-time PNG generation |

Official references (fetched during planning):
- Static prerendering: https://tanstack.com/start/latest/docs/framework/react/guide/static-prerendering
- SEO / head / sitemap: https://tanstack.com/start/latest/docs/framework/react/guide/seo
- Cloudflare hosting: https://tanstack.com/start/latest/docs/framework/react/guide/hosting
- EmailJS SDK: https://www.emailjs.com/docs/sdk/init/ , https://www.emailjs.com/docs/sdk/send/
- Motion for React: https://motion.dev/docs/react-quick-start

### 4.2 Build & prerender configuration

`vite.config.ts`:

```ts
import tailwindcss from '@tailwindcss/vite'
import { cloudflare } from '@cloudflare/vite-plugin'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    cloudflare({ viteEnvironment: { name: 'ssr' } }),
    tanstackStart({
      prerender: {
        enabled: true,
        crawlLinks: true,
        failOnError: true,
      },
      pages: workEntries.map((w) => ({
        path: `/work/${w.slug}`,
        prerender: { enabled: true, outputPath: `/work/${w.slug}/index.html` },
      })),
    }),
    viteReact(),
    tailwindcss(),
  ],
  resolve: { alias: { '@': ... } },
})
```

- `/`, `/work`, `/about`, `/contact` are auto-discovered static routes; `/work/$slug` is emitted once per content entry via explicit `pages` (deterministic, not dependent on crawl order). `404` rendered by the not-found component; SPA fallback is not required for known routes.
- Remove the SPA-only `src/main.tsx`, `tanstackRouter` plugin, `index.html`, `src/module/home` hello-world files. Root route `src/routes/__root.tsx` provides the HTML shell (`<HeadContent />`, `<Scripts />`, theme bootstrap script, skip link, Header, `<Outlet />`, Footer) via Start's `shellComponent`/`component` API per current docs.
- Source layout keeps repo convention:
  ```
  src/
    routes/                  # thin route files: head(), loader(), component
    components/              # shared UI (Button, ExternalLink, ThemeToggle, Header, Footer…)
    content/                 # site.ts, experience.ts, work.ts, work/*.md
    styles/globals.css       # Tailwind import, @theme tokens, base styles
    modules/
      home/ work/ about/ contact/ not-found/
        components/ styles/ hooks/ constants/
    lib/                     # helpers (cn, site-url, og, mailto)
  ```
  `@/` alias continues to point at `src/`.

`wrangler.jsonc` (no routes, no workers.dev URL hardcoded — reachable via workers.dev by default when no custom domain route exists):

```jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "site",
  "compatibility_date": "2026-12-24",
  "compatibility_flags": ["nodejs_compat"],
  "main": "@tanstack/react-start/server-entry",
  "observability": { "enabled": true }
}
```

- `scripts`: `dev: vite dev`, `build: pnpm og && vite build && tsc -b`, `preview: vite preview`, `deploy: pnpm build && wrangler deploy`, `og: node scripts/generate-og.ts`, plus existing `lint`, `lint:fix`, `format`, `format:check`.
- **Site origin is environment-driven**: `SITE_URL` env var (build-time, default `http://localhost:3000` for local dev only). Used for canonical URLs, OG image absolute URLs, sitemap host, JSON-LD. `https://site.fathulfmy.workers.dev` is supplied only as a command-line env value during verification; it must never appear in committed config, README claims, or content. `fathulfahmy.com` is not available yet and is not referenced as live.

### 4.3 Build outputs & verification

- Prerendered HTML emitted into the client build (`dist/client/**/index.html`), assets under `dist/client/assets`, generated worker config under `dist` consumed by `wrangler deploy` (do not bypass generated config with `--config`; see hosting guide).
- OG PNGs are generated before Vite build into `public/og/` (git-ignored or committed — implementation choice; deterministic output).

---

## 5. Design system

Direction: clean, minimal, editorial — typography-led with one accent, generous whitespace, restrained motion. Premium/Awwwards-level craft **without** novelty that costs comprehension.

### 5.1 Art direction — "Index" (the Awwwards brief)

The guardrails in §5.4–5.6 keep the site usable; the art direction is what makes it memorable. Concept: **a technical catalogue / editorial index** — the quiet precision of an engineering spec sheet crossed with a print magazine. Every project is a numbered entry, every page is a spread, typography does the heavy lifting, one accent blue, and motion is choreographed in a small named vocabulary rather than sprinkled everywhere.

**Signature moments (must be built):**

1. **Oversized hero wordmark** — the name set in Instrument Serif at `clamp(4.5rem, 13vw, 11rem)`, tight leading (`0.9`), italic accent on *Fahmy*; mono eyebrow `Full Stack AI Engineer — Malaysia`; full-bleed hairline rule; staggered line-mask reveal (each line rises 100% from a clipped overflow mask, 600ms, 80ms stagger). Splash fills ~85svh and both CTAs are visible without scrolling on a 360×640 screen.
2. **Catalogue numbering** — every Work entry carries a mono index `04 / 25` derived from its position in `work.ts` (not stored). Shown on list cards, featured cards, and detail pages ("Entry 04 — 25"). Gives rhythm and answers "where am I" at zero cognitive cost.
3. **Editorial 12-column grid** — asymmetric: mono section labels in cols 1–3 (sticky on desktop), content in cols 4–12; full-bleed hairline rules between sections; vertical rhythm 72px mobile / 104px tablet / 144px desktop between sections.
4. **Work covers as typographic plates** — placeholders are not grey boxes. Each cover (1200×750, 16:10) is a composed plate: Latte/Mocha field, project title in Instrument Serif, mono category + language, and an accent geometric mark that varies by `action.kind` (website = circle, npm = stacked bars, marketplace = diamond, source = grid), plus the catalogue number. Same system feeds the build-time OG images so covers and share cards are visibly one family. Real screenshots later slot into the same framed plate.
5. **Footer as outro** — giant clipped wordmark *Fathul Fahmy* (~14vw, display serif) above the footer meta, with the quiet "Want to work together?" link and socials. The one place a bigger flourish is allowed.
6. **Hairline geometry, flat print feel** — 1px borders, catalogue corner ticks on featured cards, section numerals; no drop shadows; one soft accent glow behind the hero at low opacity; optional inline-SVG grain at 3–4% over hero and footer only (zero network cost).
7. **Motion choreography (within §5.5 rules)** — line-mask hero reveal; sticky section labels; ±6% cover parallax on featured items (desktop); list cards reveal with 40ms stagger; underline slide + arrow nudge on links/buttons; theme-toggle knob slide; copy-email label morph ("Copy" → "Copied"). Total named motion vocabulary: **8 effects**, reused consistently — nothing improvised per page.
8. **Detail page composition** — mono index + oversized title above a full-bleed cover; sticky left rail on desktop (meta, topics, primary action, source link) with body column ≤ 65ch in `prose`; on mobile the rail becomes a compact top block with the primary action still first.

**What "Awwwards-calibre" means as acceptance (reviewed at 1440×900 and 390×844):**

- Within 3 seconds: name, role, and next action are unmistakable; the page still feels *designed*, not templated.
- One memorable, repeatable device (oversized serif vs. precise mono, catalogue index) carried with discipline across all five pages, covers, OG images, favicon and 404.
- Fluid type scale tokens only: display 72–176px, h1 48–88px, h2 32–48px, lede 20–24px, body 17–18px, mono 12–13px; exactly three families.
- Spacing on a 4px base; radii tokens (12px cards, full pills); every state designed — hover, focus-visible, active, disabled, loading, error, empty, 404, `::selection` in accent.
- No visual loose ends: placeholder covers, 404, OG images, favicon and dark mode are all art-directed from the same system.
- Images: AVIF/WebP, explicit dimensions, `loading="lazy"` below the fold, `fetchpriority="high"` only for the hero portrait/cover.
- Lighthouse target ≥ 95 Performance / Accessibility / Best Practices / SEO on Home, Work, a work detail, About, Contact; CLS ≈ 0.
- Craft target, stated plainly: WebGL/3D, custom cursors, smooth-scroll libraries and long preloaders are **deliberately traded away** for the zero-guess requirement — the ambition is editorial confidence and choreography, not effects.

### 5.2 Typography (self-hosted, open source)

- **Display/headlines**: *Instrument Serif* (4rem–6rem hero, 2.5rem–4rem page titles), roman with italic accents on one word/phrase.
- **Body/UI**: *Geist Variable* (base 16px mobile / 17–18px desktop, line-height 1.6; prose max 65ch).
- **Meta/labels/tags/dates/code**: *JetBrains Mono Variable* (uppercase mono eyebrows, letter-spacing 0.08em, 12–13px).
- Load via Fontsource imports in `globals.css` / root; preload primary woff2 where supported; `font-display: swap`; system fallback stack. No external font CDN requests.

### 5.3 Color & theme

- CSS custom properties in Tailwind v4 `@theme` (semantic tokens: `bg`, `surface`, `text`, `muted`, `border`, `accent`, `accent-contrast`).
- Proposed palette (Catppuccin-derived, to confirm at visual review): **Latte** neutrals for light, **Mocha** neutrals for dark, single accent **Blue** (`#1e66f5` light / `#89b4fa` dark). No gradients as primary surfaces; subtle accent glow/gradient only as decorative detail on the splash.
- **Light is default.** Dark toggled explicitly; persisted in `localStorage('theme')`; applied by a small blocking inline script in `<head>` before paint (no flash). Toggle is a real `<button>` with accessible name ("Switch to dark theme" / "Switch to light theme") and visible pressed state. Setting `color-scheme` accordingly.
- Text contrast ≥ 4.5:1 (large ≥ 3:1), UI/borders ≥ 3:1 in both themes.

### 5.4 Layout

- Max content width ~72rem (1152px), side gutters 20px mobile / 32px tablet / 48px desktop.
- Page header block (mono eyebrow → display H1 → lede) consistent on all inner pages.
- Cards: square-ish 1px borders (`border`), 12–16px radius, flat surfaces, cover image 16:10 with `aspect-ratio` (no layout shift).
- Breakpoints: 1 col < 640px, 2 col ≥ 768px, 3 col ≥ 1024px for grids.

### 5.5 Motion (Motion 15, `motion/react`)

Allowed, all subtle and short:

| Moment | Treatment | Duration |
| --- | --- | --- |
| Hero/splash entrance | Staggered fade + 16px rise for eyebrow, H1, line, CTAs (stagger ≤ 80ms) | 500–600ms, ease-out |
| Section reveal | `whileInView` once: opacity 0→1, y 24→0 | 500ms |
| Work cover hover | Image `scale` 1→1.04 + arrow nudge, border accent | 200–300ms |
| Featured covers on scroll (desktop only) | `useScroll` + `useTransform` y-parallax within ±6% of image height | continuous, subtle |
| Button/link micro | Background/underline/focus transitions | ≤ 150ms |
| Route change | Instant by default; optional ≤ 200ms content fade only if it never delays navigation | ≤ 200ms |

Hard rules:
- GPU-friendly properties only (transform, opacity, filter).
- Global `<MotionConfig reducedMotion="user">` **and** `useReducedMotion()` checks: with `prefers-reduced-motion: reduce`, no transforms, no parallax, no entrance offsets (content simply appears).
- **Progressive enhancement**: prerendered HTML shows all content and links without JS (no `opacity: 0` baked into SSR markup). Animations apply only after hydration or via `@media (prefers-reduced-motion: no-preference)`.
- Forbidden: scroll hijacking, scroll-snap storytelling, Lenis or smooth-scroll libraries, custom cursors, preloaders longer than 500ms (none recommended), WebGL/3D, autoplaying audio/video, carousels, content hidden behind hover, text that only appears after animation.
- Motion is not used on the Contact form fields or error states (never delay or obscure feedback).

### 5.6 Zero-guessing accessibility checklist

- Semantic landmarks: `header`, `nav`, `main`, `footer`; skip-to-content link first in tab order; one `h1` per page, ordered headings.
- All interactive elements reachable by keyboard with a **visible 2px accent focus ring** (offset 2px); no focus traps except the mobile menu, which closes on Escape.
- Touch targets ≥ 44×44px. Nav items are plain text links, active page indicated by accent + `aria-current="page"`.
- External links announce "(opens in new tab)" to screen readers and show the external icon visually.
- Contact form: programmatic `label for`, required marked in text, inline errors linked via `aria-describedby` + `aria-invalid`, error summary `role="alert"`, success `aria-live="polite"`, focus moves to first invalid field on failed submit.
- No information conveyed by color alone; images have meaningful `alt` (decorative → `alt=""`); `lang="en"`.
- Dark mode, reduced motion, keyboard-only, 200% zoom, and 320px viewport must all remain fully usable.

---

## 6. SEO, metadata & social

- Every route exports `head()` returning title, description, canonical, Open Graph and Twitter meta:
  - Home: `Fathul Fahmy — Full Stack AI Engineer`
  - Others: `<Page> — Fathul Fahmy` (Work: "Work — …", Work detail: `<Project> — Fathul Fahmy`, About, Contact).
  - Descriptions: hand-written for home/about/contact; `summary` for work list/detail.
- Tags per page: `title`, `description`, `link rel=canonical`, `og:type` (`website`; `article` on work detail), `og:site_name`, `og:title`, `og:description`, `og:url`, `og:image` (absolute 1200×630), `og:image:width/height`, `og:image:alt`, `twitter:card=summary_large_image`, `twitter:title`, `twitter:description`, `twitter:image`.
- **OG images generated at build time** by `scripts/generate-og.ts` (satori → SVG → resvg → PNG) for: `/`, `/work`, each `/work/$slug`, `/about`, `/contact`. Shared template: Latte background, wordmark, mono eyebrow, display title (Instrument Serif), accent rule, URL line. Stored in `public/og/`; filenames `home.png`, `work.png`, `work-<slug>.png`, `about.png`, `contact.png`.
- `sitemap.xml` generated by TanStack Start sitemap support (host from `SITE_URL`) and `robots.txt` in `public/` pointing to it; sitemap includes all routes.
- JSON-LD `Person` (name, jobTitle "Full Stack AI Engineer", url, sameAs GitHub + LinkedIn, email) on Home; `CreativeWork`/`SoftwareSourceCode` optional on Work detail.
- `index.html`-equivalent shell: `<meta name="theme-color">` per theme, placeholder favicon, `<html lang="en">`.

---

## 7. Deployment, local testing & verification

### 7.1 Local (source of truth during development)

1. `pnpm install`
2. `pnpm dev` → test on `http://localhost:<port>` (Vite/TanStack Start dev server).
3. `pnpm build && pnpm preview` → verify the **prerendered** output, not just dev:
   - every route returns 200 (overview + all `/work/<slug>`), unknown slug → 404 page;
   - HTML source contains real content and correct `<title>`/meta/OG/canonical per route;
   - navigation, keyboard tab order, skip link, mobile menu, theme toggle + persistence + no flash, dark/light contrast;
   - motion with/without `prefers-reduced-motion`, no layout shift (CLS ~0), no horizontal scroll at 320px;
   - Contact: validation errors, honeypot, success state with real IDs (if available), and fallback with missing IDs/offline/JS disabled — mailto prefilled with typed subject/body, copy button works;
   - JS disabled: all text/links readable; no `<opacity:0>` content in prerendered HTML.
4. `pnpm lint` and `pnpm format:check` pass; `tsc -b` clean.

### 7.2 Deploy verification

- Deploy with `wrangler deploy` (or Workers Builds on push) using `SITE_URL` set to the deployment URL for that build; `https://site.fathulfmy.workers.dev` is used **only** to verify the deployment (curl/Playwright-style checks of status codes, prerendered HTML, meta/OG URLs, 404 handling, form fallback). It is not committed anywhere.
- Workers Builds keeps building on push to `master`: build `pnpm build`, deploy `wrangler deploy`. README updated to reflect env-driven origin and remove "served at fathulfahmy.com" claims.

---

## 8. Acceptance criteria

- [ ] `/`, `/work`, `/work/<all 25 slugs>`, `/about`, `/contact` each served as static prerendered HTML with unique title, description, canonical, OG image + Twitter tags.
- [ ] Home shows splash, exactly 3 featured projects, footer with quiet contact CTA; header nav = Home/Work/About/Contact + theme toggle; works without JS.
- [ ] Work list shows all 25 projects; every primary action label reflects real intent and opens in a new tab with accessible cue; fallback wording table respected.
- [ ] Work detail leads with the primary action, has secondary source link, renders markdown body, 404s unknown slugs.
- [ ] About shows placeholder photo, bio, real experience timeline (4 entries), skills strip.
- [ ] Contact form: 3 fields, validation, honeypot, sending/success/error states, lazy-loaded EmailJS via env vars, always-visible plaintext email + copy + prefilled mailto fallback on every failure path.
- [ ] Light default, persisted dark toggle with no flash, AA contrast, visible focus, 44px targets, reduced-motion fully honors preference, no scroll-jacking/custom cursor/preloader.
- [ ] Art direction "Index" implemented: oversized hero wordmark with line-mask reveal, catalogue numbering (`01 / 25`) on cards and details, editorial 12-col grid with sticky section labels, typographic placeholder covers + OG plates from one system, giant footer wordmark, ≤ 8 named motion effects reused consistently.
- [ ] Visual review at 1440×900 and 390×844 passes the §5.1 acceptance list (three families, fluid type tokens, every interactive state designed, no loose ends); Lighthouse ≥ 95 across all four categories on the five page types.
- [ ] `motion` (not GSAP) is the only animation library; fonts self-hosted from Fontsource; no third-party trackers; optional Cloudflare Web Analytics only.
- [ ] `wrangler.jsonc` has no custom-domain routes and no hardcoded workers.dev/fathulfahmy.com URL; `SITE_URL` drives meta; OG script + sitemap + robots.txt exist.
- [ ] `pnpm lint`, `pnpm format:check`, `pnpm build` clean.
- [ ] Verified locally on localhost and after deploy at `https://site.fathulfmy.workers.dev`.

---

## 9. Decision log

| # | Decision | Outcome |
| --- | --- | --- |
| 1 | Primary goal | Credibility (know me) → usage (use what I built) → hiring; contact is present but quiet |
| 2 | v1 pages | Home (splash, selected work, footer), Work list + detail, About (info, photo, experience), Contact |
| 3 | Content storage | TypeScript + Markdown in repo; no CMS/DB/runtime API |
| 4 | Rendering | Static per route; per-route title, description, image; TanStack Start prerender |
| 5 | Visual direction | Clean minimal, zero-guess navigation for ages 5–50, typography/imagery/motion at Awwwards craft level — concretised as the "Index" art direction (§5.1): catalogue numbering, oversized serif + mono contrast, editorial 12-col grid, 8-effect motion vocabulary |
| 6 | Contact | EmailJS latest SDK, fields email/subject/body, plaintext email + prefilled mailto fallback |
| 7 | Privacy | No third-party trackers; no CAPTCHA; Cloudflare Web Analytics optional |
| 8 | Work model | Unified typed entry + markdown body; explicit intent-reflecting action labels; external links new tab; all 25 public projects, 3 featured |
| 9 | About | Bio + photo + experience timeline + skills; no resume PDF; real experience, placeholder photo/bio copy |
| 10 | Contact details | `@emailjs/browser`, env-var IDs, honeypot, no name field, EmailJS lazy-loaded |
| 11 | Motion | **Motion 15** (not GSAP); reveals + subtle parallax only; full reduced-motion support; no scroll-jacking |
| 12 | Typography/theme | Self-hosted open-source fonts (Geist / Instrument Serif / JetBrains Mono); one accent; light default + persisted dark toggle |
| 13 | Build/deploy | TanStack Start static prerender + Cloudflare Vite plugin; workers.dev URL only for verification; custom domain route removed |
| 14 | Spec location | `C:\dev\site\docs\spec.md` |

### Assumptions recorded (flag if wrong)

- "20205 2026" for AsiaQuest read as **2025 – 2026**; "Webby" kept as given; DHL IT Services 2026–present as given.
- `https://site.fathulfmy.workers.dev` treated literally as the verification hostname (not committed).
- Font pairing and Catppuccin-derived palette are proposals to confirm at visual review; easy to change via tokens.
- Profile README repo `fathulfahmy` and `site` repo excluded from Work.

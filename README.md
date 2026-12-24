# Site

Personal website built with Vite, React, TanStack Router, and Tailwind CSS.

## Quick Start

```bash
pnpm install
pnpm dev
```

Open `http://localhost:5173` to view the site.

## Scripts

- `pnpm dev` - start the development server
- `pnpm build` - type-check and build for production
- `pnpm preview` - preview the production build
- `pnpm lint` - run ESLint
- `pnpm lint:fix` - run ESLint and fix issues
- `pnpm format` - format with Prettier
- `pnpm format:check` - check formatting with Prettier

## Structure

```text
src/
  main.tsx          # app entry, router setup
  routes/           # TanStack Router file-based routes
  components/       # shared components
  styles/           # shared styles
  hooks/            # shared hooks
  constants/        # shared constants
  modules/          # feature modules
    home/
      components/
      styles/
      hooks/
      constants/
```

Each module mirrors the top-level structure but is scoped to that module only. Shared code lives at the top level of `src/`. The `@/` alias points to `src/`.

## Deployment

Deployed with Cloudflare Workers Builds (Git integration). No GitHub Actions workflow or repository secrets are needed.

1. In the Cloudflare dashboard, go to **Workers & Pages → Create application → GitHub** and select this repository.
2. Use Worker name `site` (must match `name` in `wrangler.jsonc`), production branch `master`, build command `pnpm build`, and deploy command `npx wrangler deploy`.
3. Cloudflare automatically builds and deploys on every push to `master`. The custom domain `fathulfahmy.com` is declared in `wrangler.jsonc` and attaches on deploy.

The site is served at [fathulfahmy.com](https://fathulfahmy.com).

## License

Distributed under the MIT License.

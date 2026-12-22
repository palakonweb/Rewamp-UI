# Rewamp UI

A copy-paste React component library — highly interactive, physically-accurate,
Framer Motion-driven components you drop directly into your codebase. No NPM
wrapper package; you own the code.

50 components across charts, backgrounds, buttons, navigation, loaders,
toggles and overlays. Browse them at `/components` in the running app.

Repo: [github.com/palakonweb/Rewamp-UI](https://github.com/palakonweb/Rewamp-UI)

None of these designs are claimed as original work — inspired by the goats of
the internet, made with love by Palak aka
[palakonweb](https://github.com/palakonweb).

## Getting started

Requires Node 18+.

```bash
npm install
npm run dev
```

| Script | What it does |
|---|---|
| `npm run dev` | Vite dev server |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build |
| `npm run lint` | ESLint over `src/`, `cli/` and `scripts/` |
| `npm run registry` | Regenerate `registry/*.json` from the component registry |
| `npm run check:colour` | Monochrome guard (see [AGENTS.md](AGENTS.md)) |

## Using components in your own project

Either copy a component's source straight from the `/components` browser in the
app, or use the bundled CLI:

```bash
npx rewampui add soft-aurora
npx rewampui add liquid-todo growth-chart
npx rewampui add --all
```

Or with another package manager's dlx runner:

```bash
pnpm dlx rewampui add soft-aurora
bunx rewampui add soft-aurora
yarn dlx rewampui add soft-aurora
```

Each component's slug is shown on its page in the component browser. The CLI
copies the implementation, any sibling stylesheet, and prints the npm packages
that component needs. It lives in [`cli/`](cli).

## Stack

- React 19 + Vite 7
- Tailwind CSS 4 — theme tokens are CSS variables in `src/index.css`, for
  light/dark support
- Framer Motion for all interaction and animation
- react-router-dom for routing
- three.js for the WebGL components

## Project structure

```
src/
  pages/              routed pages: landing, component browser
  components/
    ui/               the component library itself, plus one Showcase per component
    ui/backgrounds/   canvas and WebGL background components
    dashboard/        the /components browser shell, sidebar and archive grid
    landing/          landing and sponsor page sections
    docsRegistry.js   the component registry: categories, slugs, lazy imports
    componentDocs.js  per-component props, hints and interaction notes
    componentUsage.js per-component copy-paste usage examples
  lib/                shared helpers (theme, syntax highlighting)
  styles/             page-scoped stylesheets
registry/             generated per-component manifests consumed by the CLI
cli/                  the `rewampui` CLI package
scripts/              registry generator and the monochrome guard
public/               fonts, logos and image assets
```

Full docs, installation notes and architecture live at `/components/documentation`
in the running app.

## Deploying

The site is a static single-page app: build it and serve `dist/`, with every
unknown path falling back to `index.html` so the client router can take it.

**Vercel** — [`vercel.json`](vercel.json) carries the whole configuration:
framework preset, `npm run build` into `dist/`, the SPA rewrite, and long cache
headers on hashed assets. Import the repository at
[vercel.com/new](https://vercel.com/new) and deploy; nothing needs setting in
the dashboard, and there are no environment variables. Locally:

```bash
npx vercel        # preview deployment
npx vercel --prod # production
```

**Cloudflare Workers** — [`wrangler.jsonc`](wrangler.jsonc) does the same job
there (`npm run build && npx wrangler deploy`). Either host works; both configs
are kept in the repo.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Brand, palette and typography rules are
in [AGENTS.md](AGENTS.md) and apply to every change.

## Support

The library is free and MIT licensed, and stays that way. If it saved you an
evening: [buy me a coffee](https://buymeacoffee.com/palakonweb). Sponsorship
slots, for a placement on the site, are at `/sponsor`.

## License

[MIT](LICENSE)

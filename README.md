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
| `npm run clips` | Record the component clips (see [Component clips](#component-clips)) |
| `npm run clips:upload` | Upload the clips to R2 |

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

The site is a single-page app plus one serverless function: build it and serve
`dist/`, with every unknown path falling back to `index.html` so the client
router can take it, and `/clips/*` answered by [`api/clip.js`](api/clip.js)
(see [Component clips](#component-clips)).

**Vercel** — [`vercel.json`](vercel.json) carries the configuration: framework
preset, `npm run build` into `dist/`, the `/clips` and SPA rewrites, and long
cache headers on hashed assets. Import the repository at
[vercel.com/new](https://vercel.com/new), then add the R2 variables from
[`.env.example`](.env.example) under **Settings → Environment Variables**
(`R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`,
`R2_CLIPS_PREFIX`) and deploy. Without them the site still works — every card
falls back to its live component. Locally:

```bash
npx vercel        # preview deployment
npx vercel --prod # production
```

**Cloudflare Workers** — [`wrangler.jsonc`](wrangler.jsonc) serves the static
site there (`npm run build && npx wrangler deploy`). It has no equivalent of
`api/clip.js`, so on that host the cards run their live components.

### Component clips

The landing bento and the `/components` gallery play short recordings of each
component in use, instead of mounting fifty live demos. The videos are not in
git and not in the build:

```bash
npm run clips                        # film everything (installed Chrome + ffmpeg)
npm run clips -- --only bento        # just the six landing cards
npm run clips -- --slug liquid-todo  # one component, wherever it appears
npm run clips:upload                 # send clips/ to R2 (reads .env.local)
```

- [`scripts/record-clips.mjs`](scripts/record-clips.mjs) films each component on
  a dev-only stage ([`capture.html`](capture.html)) and writes MP4s and posters
  to `clips/` (gitignored), plus the list of what exists to
  [`src/components/clips/manifest.json`](src/components/clips/manifest.json),
  which *is* committed.
- [`scripts/upload-clips.mjs`](scripts/upload-clips.mjs) puts them in the R2
  bucket under `R2_CLIPS_PREFIX`, skipping files that have not changed.
- In development the Vite server serves `clips/` at `/clips`; in production
  `api/clip.js` reads them from the private bucket. It only serves keys that
  look like a clip, under the prefix, so nothing else in the bucket is
  reachable.
- A component with no clip, or whose clip fails to load, runs live.

After adding or changing a component: re-film it, upload, and commit the
manifest.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Brand, palette and typography rules are
in [AGENTS.md](AGENTS.md) and apply to every change.

## Support

The library is free and MIT licensed, and stays that way. If it saved you an
evening: [buy me a coffee](https://buymeacoffee.com/palakonweb). Sponsorship
slots, for a placement on the site, are at `/sponsor`.

## License

[MIT](LICENSE)

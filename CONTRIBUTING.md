# Contributing to Rewamp UI

Thanks for wanting to help. This is a copy-paste component library: the code a
visitor copies is the code in `src/components/ui`, so the bar is that every
component works standalone when it lands in someone else's project.

## Getting set up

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
| `npm run check:colour` | Monochrome guard (see [AGENTS.md](AGENTS.md)) |
| `npm run registry` | Regenerate `registry/*.json` from `docsRegistry.js` |

`npm run lint` must pass with zero problems before a pull request.

## Adding a component

1. Write the implementation in `src/components/ui/<Name>.tsx`. Any stylesheet
   goes beside it as `<Name>.css` — the registry ships siblings automatically.
2. Write a showcase in `src/components/ui/<Name>Showcase.jsx`. The showcase is
   the demo stage; it is not what a visitor installs.
3. Register it in [`src/components/docsRegistry.js`](src/components/docsRegistry.js)
   with `makeLazy('Title', 'slug', () => import('./ui/<Name>Showcase'), '<Name>Showcase')`.
4. Document props and interaction in
   [`src/components/componentDocs.js`](src/components/componentDocs.js), and the
   copy-paste example in
   [`src/components/componentUsage.js`](src/components/componentUsage.js).
   Only document props the component actually reads.
5. Run `npm run registry` and commit the generated manifest.
6. Run `npm run lint` and `npm run build`.

The implementation must own its own lifecycle: canvas and WebGL components
pause when off screen, debounce resize, cap `devicePixelRatio`, and dispose
their renderer, geometry and material on unmount.

## House rules

- **Palette and type** are fixed — read [AGENTS.md](AGENTS.md) before changing
  any colour or font. The site chrome is monochrome; components whose subject
  *is* colour are the documented exception and must be allowlisted in
  `scripts/check-monochrome.mjs` with a reason.
- **No dead code.** If a prop, state value or import is not read, remove it
  rather than leaving it for later — advertised props that the component
  ignores are treated as bugs.
- **Animation** goes through Framer Motion; don't add a second animation
  library.

## Commit messages

Conventional-commit style, lowercase, scoped to the area touched:

```
feat(ui): liquid boost gets smaller
fix(registry): manifests stop shipping unused dependencies
```

## Reporting a bug

Open an issue with the component slug, the browser, and what you expected
versus what happened. A reproduction on the live `/components/<slug>` page is
the fastest route to a fix.

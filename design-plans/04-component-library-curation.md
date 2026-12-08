# Curate the component library from 92 registered components to ~60, then pixel-polish every survivor

Written against: 8392c93

## Evidence chain

- Surface: `/components` browser (`src/pages/ComponentsPage.jsx`), driven entirely by `src/components/docsRegistry.js`
- Current inventory: **92 components registered** across 10 categories in `docsRegistry.js`; **151 files** physically exist in `src/components/ui/`
- Gap between the two numbers: some files are the "real" component implementation that a thin `*Showcase.jsx` wrapper lazy-imports for the docs page (e.g. `FolderTabCard.jsx` backs `FolderTabCardShowcase.jsx`); some are app infrastructure (`ErrorBoundary.jsx`, `Skeleton.jsx`, `ThemeToggle.jsx`, `CodeHighlight.jsx`, `DocumentationContent.jsx`, `InstallSection.jsx`, `VisitorCounter.jsx`, `BackgroundHeroOverlay.jsx`, `CanvasShimmerSkeleton.jsx`) — not products, out of scope for curation
- **True orphans** (not registered in `docsRegistry.js`, only referenced from landing-page decoration in `src/components/sections/InfiniteSpiralGallery.jsx` / `HeroCardStage.jsx`, with no doc page, no install command, no source tab): `AIProductBentoShowcase`, `AuroraBackgroundShowcase`, `AuroraToggleShowcase`, `ConfettiButtonShowcase`, `CosmicSparkleToggleShowcase`, `FloatingDockNavbarShowcase`, `GlassProfileCardShowcase`, `GlowButtonShowcase`, `MacOSSidebarShowcase`, `MinimalDotNavbarShowcase`
- **Fully dead code** (referenced nowhere, not even in landing decoration): `HalftonePixelBackground.jsx`
- Problem: 92 registered components spread the "pixel-perfect, production-grade" bar too thin across many near-duplicate effects (e.g. 19 navbars, 20 backgrounds), and the orphans/dead file add unmaintained surface area and confuse the CLI's registry generation (`scripts/generate-registry.mjs`)

## Design decision

Per the approved plan: **propose, then you approve** before any deletion. This document is that proposal — a ranked keep list of 60 components (within the 50-60 target) plus every cut with a one-line reason, grouped by category to show what's displacing what. Nothing is deleted yet.

Selection criteria applied per category:
1. **Distinctiveness** — when 2-3 registered components are visibly the same idea (e.g. three different "arc of cards" carousels, three glass navbars), keep the strongest one, cut the rest instead of polishing duplicates.
2. **Utility** — functional/utility components (account menu, FAQ accordion, copy button, search) outrank purely decorative variants when both are otherwise equal.
3. **Signature value** — the library's most elaborate, clearly-flagship pieces (Receipt Printer at 1,126 lines, the five AI orb variants, Hero Morph Navbar, Editorial 3D Orbit Carousel) are kept even where a category is already crowded, because they're the pieces that differentiate this library from Aceternity/React Bits/Rare UI rather than echo them.
4. **Maturity signal** — components already split into `Component.tsx` + `ComponentSource.ts` + thin `*Showcase.jsx` (the CLI-ready pattern) are weighted slightly up over single-file showcases when a tie needs breaking.

## Proposed keep list (60) and cuts (32), by category

### Animated Backgrounds — keep 10 of 20
Keep: Plexus Engine, Particle Wave, Hyperspeed Warp, Spotlight Grid, Cosmic Dust, Ambient Glow Orbs, Water Caustics Background, Silk Waves Background, Singularity Flare Background, Layered Paper Waves Background
Cut: Liquid Cursor Gradient, Ascii Matrix Hover, Elastic Line Grid, Ripple Grid (overlaps Spotlight Grid), Soft Aurora (overlaps nothing kept but weakest of the aurora-family effects), Sine Ribbons (overlaps Silk Waves), Refracted Beams (overlaps Hyperspeed Warp's light-beam language), Real Snow Background / pixel-snow-background (seasonal/niche), Gradient Wave Background (overlaps Silk Waves), Pixel Cloud Background (niche, low reuse)

### Buttons — keep 8 of 12
Keep: Shimmer Button, Chrome Border Button, Slide To Confirm Button, Rainbow Button, Frosted Gel Button, Copy Code Button, Neumorphic Download Button, Duration Book Call Button
Cut: Googly Eyes Button (gimmick, low production reuse), Gloss Button (overlaps Chrome Border/Frosted Gel glass language), Book A Call Button (superseded by Duration Book Call Button, same pattern), Create New Button (generic, no distinct treatment vs a plain primary button)

### Text Animations — keep 8 of 10
Keep: Kinetic Reel Text, Split Text Reveal, Character Scramble Text, Gradient Reveal Text, Spotlight Text, Typewriter Text, Velocity Marquee Text, Literal Clipboard
Cut: Word By Word Text (overlaps Split Text Reveal), Flip 3D Text (heaviest visual cost for the least reuse once Character Scramble + Split Text Reveal are kept)

### Toggles — keep 3 of 3 (no cuts; each is distinct, category is already lean)

### Cursors — keep 2 of 2 (no cuts; both distinct, category is already lean)

### Navbars — keep 9 of 19
Keep: Hero Morph Navbar (flagship), Fluid Wave Navbar, Magnetic Pill Navbar, Curtain Reveal Navbar, Dark Mode Mobile Navbar, Account Menu, Glass Action Dock, Orbiting Planets Navbar, Share Sheet Toolbar
Cut: Pill Expand Navbar (overlaps Magnetic Pill), Pixel Dot Navbar (niche aesthetic), Circular Radial Navbar (low practicality as a real nav), Jelly Scoop Navbar (overlaps Curtain Reveal), Liquid Underline Navbar (overlaps Fluid Wave), Morphing Tab Navbar (overlaps Magnetic Pill/Pill Expand), Skeleton Nav Reveal (loading-state gimmick, not a standalone navbar), Glass Segment Navbar (overlaps Glass Action Dock), Connected Bubble Navbar (overlaps Magnetic Pill), Glass Stretch Nav (overlaps Glass Action Dock)

### Search Bars — keep 2 of 2 (no cuts; category is already lean)

### Sidebars — keep 3 of 3 (no cuts; each is distinct, category is already lean)

### Cards — keep 9 of 14
Keep: Perspective Flip Deck, Editorial 3D Orbit Carousel, Gradient Card Carousel, Folder Tab Card, Smooth FAQ Accordion, Process Steps Card, Task Card, Todo List, Receipt Printer
Cut: Diagonal Card Stack (overlaps Perspective Flip Deck), Orbital Card Arch + Arch Card Carousel (three "arc of cards" concepts incl. Editorial 3D Orbit Carousel is one too many — Editorial 3D Orbit is the strongest, cut the other two), Glow Peek Card (generic hover-glow, overlaps Folder Tab Card's role), Notification Bell Stack (single-use widget, low general reuse)

### UI for AI — keep 6 of 7
Keep: Marbled Fluid Orb, Fluid Morph Orb, Wireframe Ring Orb, Particle Morph Orb, Message Input Bar, AI Prompt Status Input
Cut: Particle Dot Orb (overlaps Particle Morph Orb — same particle technique, Morph is the more featured of the two)

**Total: 60 kept, 32 cut.**

## Separately: dead/orphaned files to resolve regardless of the above

These are not in the 92-component count at all, so they're not part of the keep/cut ratio, but they're unmaintained surface area:
- `HalftonePixelBackground.jsx` — referenced nowhere; delete.
- 10 landing-page-only decoration components (`AIProductBentoShowcase`, `AuroraBackgroundShowcase`, `AuroraToggleShowcase`, `ConfettiButtonShowcase`, `CosmicSparkleToggleShowcase`, `FloatingDockNavbarShowcase`, `GlassProfileCardShowcase`, `GlowButtonShowcase`, `MacOSSidebarShowcase`, `MinimalDotNavbarShowcase`) — used only inside `InfiniteSpiralGallery.jsx`/`HeroCardStage.jsx` for landing-page decoration, never shipped as installable components. Decision needed: either (a) promote any of these that are visually strong into the registry as real components (counted against the 60), or (b) keep them as landing-only decoration (acceptable, not dead code, but should be clearly out of the "60 components" count so nobody expects a doc page/install command for them), or (c) delete and replace that landing-page gallery slot with an already-kept registry component instead, so the landing page only ever shows real, installable components.

## Scope

- Inherit: `docsRegistry.js` structure (categories, `makeLazy` helper, slugs), the CLI's `scripts/generate-registry.mjs`, every `registry/*.json` file, the `/components/:slug` detail page template
- Exclude from this pass: app infrastructure files listed above (ErrorBoundary, Skeleton, ThemeToggle, CodeHighlight, DocumentationContent, InstallSection, VisitorCounter, BackgroundHeroOverlay, CanvasShimmerSkeleton) — not products, not subject to the 50-60 count
- This document only proposes; no file is deleted, no registry entry is removed, until you approve or amend the list above

## Validation

- After approval: `npm run lint` and `npm run build` still pass with the cut entries removed from `docsRegistry.js`
- `scripts/generate-registry.mjs` regenerates `registry/*.json` with exactly the 60 kept components (plus whatever the orphan decision adds) and no stale JSON left over for cut slugs
- `grep -rn "<cut-component-name>"` across `src/` returns nothing once a component is actually removed, confirming no dangling import

## Stop conditions

- Stop and ask again if you want a different split than roughly 10/8/8/3/2/9/2/3/9/6 across categories — the category balance above is my judgment call, not a hard constraint
- Stop before deleting any file until this list (or your edited version of it) is explicitly approved

## Next step once approved

Phase 2, in small reversible commits: (1) remove the 32 cut entries from `docsRegistry.js` + delete their now-unused files + regenerate `registry/*.json`, in one commit; (2) resolve the 11 orphan/dead files per your decision above, in a second commit; (3) then begin the per-component pixel-polish pass (visual tokens, code quality, accessibility, responsive/perf — the four-part bar you approved) on the 60 survivors, in small batches by category, each as its own commit.

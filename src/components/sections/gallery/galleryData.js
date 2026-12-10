import { categories, findComponentBySlug } from '../../docsRegistry';

/* ═══════════════════════════════════════════════════════════════════
   Landing-page data, all of it derived from the real registry so the
   page cannot drift out of date when a component is added.
   ═══════════════════════════════════════════════════════════════════ */

export const REPO_URL = 'https://github.com/palakonweb/Rewamp-UI';
export const X_URL = 'https://x.com/palakonweb';
export const GITHUB_USER_URL = 'https://github.com/palakonweb';

/* Where "become a sponsor" points. Swap for a GitHub Sponsors / Polar /
   Open Collective URL once one exists - until then it goes to the repo,
   which is the honest destination. */
export const SPONSOR_URL = REPO_URL;

export const COMPONENT_COUNT = categories.reduce((n, c) => n + c.components.length, 0);
export const CATEGORY_COUNT = categories.length;
export const NEW_COUNT = categories.reduce(
  (n, c) => n + c.components.filter((x) => x.isNew).length,
  0
);

/* Short labels for the filter rail: the registry's names are written for
   the docs sidebar and are too long for a 30px pill. */
const SHORT_LABEL = {
  bgs: 'Backgrounds',
  buttons: 'Buttons',
  text: 'Text',
  toggles: 'Toggles',
  cursors: 'Cursors',
  navbars: 'Navbars',
  'search-bars': 'Search',
  sidebars: 'Sidebars',
  cards: 'Cards',
  'ai-ui': 'UI for AI',
};

/* One entry per category: pill label, index anchor, count, and the
   component list the index section renders. */
export const CATEGORY_INDEX = categories.map((c) => ({
  id: c.id,
  anchor: `cat-${c.id}`,
  label: SHORT_LABEL[c.id] ?? c.name,
  name: c.name,
  count: c.components.length,
  items: c.components.map((x) => ({
    slug: x.slug,
    title: x.title,
    isNew: Boolean(x.isNew),
  })),
}));

/* ── The wall: the gallery that sits under the hero ──────────────────
   Twelve components, pulled from the registry. Only the slug, the
   tile's footprint and a one-line description are written here; the
   title and the lazy import come from docsRegistry, so a rename there
   can never leave this page stale.

   The description is what the tile's name plate reads, and it is the
   only prose about an individual component on this page - worth
   having, since a wall of live demos is otherwise invisible to a
   search engine.

   Twelve rather than the whole archive: the wall is an invitation,
   not the catalogue. /components is the catalogue.

   `aspect` is the tile's footprint on the masonry, chosen per
   component so the demo inside is never clipped at a column width of
   roughly 330-400px. The order is read down the three columns, so
   tall and short tiles are interleaved rather than clustered. */
const PICKS = [
  ['command-search', 'aspect-[4/5]', 'Keyboard-friendly search and command palette.'],
  ['fluid-morph-orb', 'aspect-[1/1]', 'Animated fluid orb for AI interfaces.'],
  ['glass-action-dock', 'aspect-[4/3]', 'Floating glass-effect navigation dock.'],
  ['kinetic-reel-text', 'aspect-[5/4]', 'Animated rolling text transitions.'],
  ['todo-list', 'aspect-[1/1]', 'Interactive task list with smooth transitions.'],
  ['pill-hover', 'aspect-[16/9]', 'Fluid pill-shaped hover interactions.'],
  ['gradient-wave-background', 'aspect-[4/3]', 'Animated gradient background for React.'],
  ['task-card', 'aspect-[4/5]', 'Interactive project and task management card.'],
  ['dither-status', 'aspect-[16/10]', 'Animated status indicators for AI agents.'],
  ['expanding-nav', 'aspect-[4/3]', 'Responsive navigation with expanding interactions.'],
  ['day-stretch-slider', 'aspect-[16/10]', 'Elastic slider with drag interactions.'],
  ['ascii-matrix-hover', 'aspect-[4/3]', 'Interactive ASCII hover animation.'],
];

export const WALL = PICKS.map(([slug, aspect, blurb]) => {
  const found = findComponentBySlug(slug);
  if (!found) throw new Error(`galleryData: unknown component slug "${slug}"`);
  return {
    slug,
    aspect,
    blurb,
    title: found.entry.title,
    load: found.entry.importFn,
  };
});

/* ── Use cases ───────────────────────────────────────────────────────
   Four jobs people reach for the library to do. Every slug below is a
   real registry entry.

   `demo` is the component the bento tile mounts live - the tile shows
   the real thing running, not a drawing of it. `picks` are the three
   links underneath. Copy follows the site's positioning: say what you
   build with it, in the words someone searching for it would use. */
export const USE_CASES = [
  {
    n: '01',
    kicker: 'Landing pages',
    title: 'Make the first impression count.',
    copy: 'Animated backgrounds and kinetic type for hero sections.',
    demo: 'pixel-cloud-background',
    picks: [
      { slug: 'hyperspeed-warp', title: 'Hyperspeed Warp' },
      { slug: 'kinetic-reel-text', title: 'Kinetic Reel Text' },
      { slug: 'gradient-wave-background', title: 'Gradient Wave' },
    ],
  },
  {
    n: '02',
    kicker: 'Product interfaces',
    title: 'Make everyday interactions better.',
    copy: 'Navigation, sidebars and command menus for dashboards and apps.',
    demo: 'frosted-glass-tab-bar',
    picks: [
      { slug: 'command-search', title: 'Command Search' },
      { slug: 'glass-action-dock', title: 'Glass Action Dock' },
      { slug: 'flower-sidebar', title: 'Flower Sidebar' },
    ],
  },
  {
    n: '03',
    kicker: 'AI interfaces',
    title: 'Give intelligence a visual language.',
    copy: 'Orbs, prompt inputs and live agent states.',
    demo: 'cat-badge',
    picks: [
      { slug: 'fluid-morph-orb', title: 'Fluid Morph Orb' },
      { slug: 'ai-prompt-status-input', title: 'Prompt Status Input' },
      { slug: 'dither-status', title: 'Dither Status' },
    ],
  },
  {
    n: '04',
    kicker: 'Micro-interactions',
    title: "It's all in the little details.",
    copy: 'Buttons, sliders and cursors with real press physics.',
    demo: 'pill-hover',
    picks: [
      { slug: 'googly-eyes-button', title: 'Googly Eyes Button' },
      { slug: 'day-stretch-slider', title: 'Day Stretch Slider' },
      { slug: 'halftone-dot-cursor', title: 'Halftone Dot Cursor' },
    ],
  },
].map((item) => {
  /* Resolved here rather than in the tile, so an unknown slug fails at
     module load with a name, not as a blank tile in production. */
  const found = findComponentBySlug(item.demo);
  if (!found) throw new Error(`galleryData: unknown demo slug "${item.demo}"`);
  return { ...item, demoTitle: found.entry.title, load: found.entry.importFn };
});

/* The stack, stated as fact rather than borrowed credibility. */
export const STACK = [
  'React 19',
  'Tailwind CSS 4',
  'Framer Motion',
  'Vite 7',
  'three.js',
  'MIT',
];

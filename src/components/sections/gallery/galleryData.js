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

/* ── The wall: 20 components, pulled from the registry ───────────────
   Only the slug, the tile's footprint and the hover hint are written
   here; the title, the category name and the lazy import all come from
   docsRegistry, so a rename there can never leave this page stale.

   `aspect` is the tile's footprint on the masonry wall, chosen per
   component so the demo inside is never clipped at a column width of
   roughly 330-480px. `note` is the hover hint - what to do with it. */
const PICKS = [
  ['gradient-card-carousel', 'aspect-[1/1]', 'Drag it'],
  ['command-search', 'aspect-[4/5]', 'Type in it'],
  ['frosted-glass-tab-bar', 'aspect-[4/3]', 'Hover the tabs'],
  ['kinetic-reel-text', 'aspect-[5/4]', 'Runs on its own'],
  ['fluid-morph-orb', 'aspect-[1/1]', 'Watch it think'],
  ['todo-list', 'aspect-[1/1]', 'Check one off'],
  ['glass-action-dock', 'aspect-[4/3]', 'Hover the dock'],
  ['pill-hover', 'aspect-[16/9]', 'Hover it'],
  ['gradient-wave-background', 'aspect-[4/3]', 'Always moving'],
  ['receipt-printer', 'aspect-[3/4]', 'Prints on demand'],
  ['dither-status', 'aspect-[16/10]', 'Streaming state'],
  ['googly-eyes-button', 'aspect-[16/10]', 'It follows you'],
  ['task-card', 'aspect-[4/5]', 'Open the card'],
  ['character-scramble-text', 'aspect-[16/10]', 'Hover to scramble'],
  ['expanding-nav', 'aspect-[4/3]', 'Pick a tab'],
  ['day-stretch-slider', 'aspect-[16/10]', 'Drag the handle'],
  ['message-input-bar', 'aspect-[16/10]', 'Write something'],
  ['ascii-matrix-hover', 'aspect-[4/3]', 'Move the cursor'],
  ['cat-badge', 'aspect-[16/10]', 'It reacts'],
  ['glow-charge-slider', 'aspect-[16/10]', 'Charge it up'],
];

export const WORKS = PICKS.map(([slug, aspect, note]) => {
  const found = findComponentBySlug(slug);
  if (!found) throw new Error(`galleryData: unknown component slug "${slug}"`);
  return {
    slug,
    aspect,
    note,
    title: found.entry.title,
    category: SHORT_LABEL[found.category.id] ?? found.category.name,
    load: found.entry.importFn,
  };
});

/* ── Use-case rows ───────────────────────────────────────────────────
   Four jobs people reach for the library to do. Every slug below is a
   real registry entry. */
export const USE_CASES = [
  {
    n: '01',
    title: 'Landing pages that hold the scroll',
    copy:
      'Full-bleed animated backdrops and kinetic type, drawn on canvas or WebGL so they stay smooth instead of thrashing layout.',
    picks: [
      { slug: 'hyperspeed-warp', title: 'Hyperspeed Warp' },
      { slug: 'kinetic-reel-text', title: 'Kinetic Reel Text' },
      { slug: 'gradient-wave-background', title: 'Gradient Wave' },
    ],
  },
  {
    n: '02',
    title: 'Product surfaces people navigate daily',
    copy:
      'Navbars, docks, sidebars and command palettes with spring physics, keyboard paths and the active-state choreography that eats a week by hand.',
    picks: [
      { slug: 'command-search', title: 'Command Search' },
      { slug: 'glass-action-dock', title: 'Glass Action Dock' },
      { slug: 'flower-sidebar', title: 'Flower Sidebar' },
    ],
  },
  {
    n: '03',
    title: 'AI interfaces that look like they think',
    copy:
      'Thinking orbs, streaming status indicators and prompt inputs - the vocabulary an assistant needs to show state without a spinner.',
    picks: [
      { slug: 'fluid-morph-orb', title: 'Fluid Morph Orb' },
      { slug: 'ai-prompt-status-input', title: 'Prompt Status Input' },
      { slug: 'dither-status', title: 'Dither Status' },
    ],
  },
  {
    n: '04',
    title: 'Micro-interactions worth noticing',
    copy:
      'Buttons, toggles, sliders and cursors with real press physics - the small stuff that makes a build feel finished.',
    picks: [
      { slug: 'googly-eyes-button', title: 'Googly Eyes Button' },
      { slug: 'day-stretch-slider', title: 'Day Stretch Slider' },
      { slug: 'halftone-dot-cursor', title: 'Halftone Dot Cursor' },
    ],
  },
];

/* The stack, stated as fact rather than borrowed credibility. */
export const STACK = [
  'React 19',
  'Tailwind CSS 4',
  'Framer Motion',
  'Vite 7',
  'three.js',
  'MIT',
];

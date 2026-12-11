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

   Twenty-five rather than the whole archive, chosen so that every
   category has two or three on the wall and no filter lands on an
   empty page.

   The count is a budget, not a shortfall. Unlike the reference these
   tiles are not images: each one is a live component, several of
   them WebGL. Showing all seventy-three at once would mount seventy-
   three canvases, so the wall stays curated and /components remains
   the catalogue.

   Pill Hover, Pixel Cloud, Todo List and Cat Badge are deliberately
   absent - they are the hero's button and the four bento tiles, all
   within a screen of here.

   `aspect` is the tile's footprint on the masonry, chosen per
   component so the demo inside is never clipped at a column width of
   roughly 330-400px. The order is read down the three columns, so
   tall and short tiles are interleaved rather than clustered. */
const PICKS = [
  ['hyperspeed-warp', 'aspect-[16/9]', 'WebGL warp corridor for hero sections.'],
  ['command-search', 'aspect-[4/5]', 'Keyboard-friendly search and command palette.'],
  ['marbled-fluid-orb', 'aspect-[1/1]', 'Marbled fluid orb for AI interfaces.'],
  ['kinetic-reel-text', 'aspect-[5/4]', 'Animated rolling text transitions.'],
  ['receipt-printer', 'aspect-[4/5]', 'Receipt that prints and tears off.'],
  ['glass-action-dock', 'aspect-[4/3]', 'Floating glass-effect navigation dock.'],
  ['singularity-flare-background', 'aspect-[1/1]', 'Volumetric light flare background.'],
  ['googly-eyes-button', 'aspect-[16/10]', 'Button whose eyes follow your cursor.'],
  ['gradient-card-carousel', 'aspect-[4/3]', 'Draggable carousel of gradient cards.'],
  ['day-night-sky-toggle', 'aspect-[16/10]', 'Toggle that turns day into night.'],
  ['halftone-dot-cursor', 'aspect-[4/3]', 'Halftone dot trail that follows the cursor.'],
  ['ascii-matrix-hover', 'aspect-[4/3]', 'Interactive ASCII hover animation.'],
  ['character-scramble-text', 'aspect-[16/10]', 'Text that scrambles into place.'],
  ['frosted-glass-tab-bar', 'aspect-[4/3]', 'Frosted tab bar with a travelling pill.'],
  ['flower-sidebar', 'aspect-[4/5]', 'Sidebar that blooms open on hover.'],
  ['dither-status', 'aspect-[16/10]', 'Animated status indicators for AI agents.'],
  ['shimmer-button', 'aspect-[16/9]', 'Button with a travelling shimmer.'],
  ['velocity-marquee-text', 'aspect-[16/9]', 'Marquee that reacts to scroll velocity.'],
  ['pill-trail-cursor', 'aspect-[4/3]', 'Pills that trail behind the cursor.'],
  ['task-card', 'aspect-[4/5]', 'Interactive project and task card.'],
  ['glow-charge-slider', 'aspect-[16/10]', 'Slider that charges as you drag it.'],
  ['expanding-nav', 'aspect-[4/3]', 'Navigation that expands on interaction.'],
  ['ai-prompt-status-input', 'aspect-[4/3]', 'Prompt input with live request state.'],
  ['slide-to-confirm-button', 'aspect-[16/9]', 'Drag the handle to confirm.'],
  ['animated-search-demo', 'aspect-[4/3]', 'Search field with animated results.'],
];

export const WALL = PICKS.map(([slug, aspect, blurb], i) => {
  const found = findComponentBySlug(slug);
  if (!found) throw new Error(`galleryData: unknown component slug "${slug}"`);
  return {
    slug,
    aspect,
    blurb,
    /* The curated order, kept so the "Featured" sort can restore it
       after the list has been sorted another way. */
    rank: i,
    category: found.category.id,
    categoryLabel: SHORT_LABEL[found.category.id] ?? found.category.name,
    isNew: Boolean(found.entry.isNew),
    title: found.entry.title,
    load: found.entry.importFn,
  };
});

/* The filter rail's tabs: All, then only the categories the wall
   actually holds - a pill that filters to nothing is worse than no
   pill. Counts come from the wall, not the registry, for the same
   reason. */
export const WALL_FILTERS = [
  { id: 'all', label: 'All', count: WALL.length },
  ...CATEGORY_INDEX.filter((c) => WALL.some((w) => w.category === c.id)).map((c) => ({
    id: c.id,
    label: c.label,
    count: WALL.filter((w) => w.category === c.id).length,
  })),
];

/* ── Use cases ───────────────────────────────────────────────────────
   Four jobs people reach for the library to do. Every slug below is a
   real registry entry.

   `demo` is the component the bento tile mounts live - the tile shows
   the real thing running, not a drawing of it. `picks` are the three
   components the tile stands for; they are no longer rendered as
   links, but the first three still name the tile's own demo set.

   Three, not four. The micro-interactions case was the bento's wide
   bottom tile and its demo was Pill Hover - which is now the hero's
   button, a screen above. A fourth row that repeated the fold's one
   action was the weakest thing on the page. Copy follows the site's positioning: say what you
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
    demo: 'todo-list',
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

/* ── Testimonials ────────────────────────────────────────────────────
   Empty, and empty on purpose.

   This array ships with nothing in it because RewampUI has no
   testimonials yet, and an invented one is not a placeholder - it is
   a fabricated endorsement from a person who did not say it. The
   section renders open slots instead, the same way the sponsor band
   renders open slots rather than borrowed logos.

   To fill one, add an object and it renders in place of a slot:

     {
       quote: 'What they actually said.',
       name:  'Their name',
       handle: '@theirhandle',
       role:  'What they do',
       href:  'https://x.com/theirhandle/status/...',  // the source
       avatar: '/avatars/name.jpg',                     // optional
     }

   `href` should point at the post or message the quote came from, so
   anyone can check it. */
export const TESTIMONIALS = [];

/* How many slots the wall shows while it is empty. */
export const TESTIMONIAL_SLOTS = 6;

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

/* ── The bento ───────────────────────────────────────────────────────
   Six components, and the cell each one takes.

   Six because the page now shows its work once. A masonry wall and a
   bento under it were two grids making the same argument, and the
   wall's filter rail was a catalogue growing inside a landing page -
   /components is the catalogue.

   Chosen for spread and for the shape of the tile they sit in: a
   full-bleed backdrop wants the big cell, a palette wants a tall
   one, a dock wants a wide one. One per category, so six tiles show
   six different kinds of thing.

   Only the slug, the cell and a one-line description are written
   here; the title and the lazy import come from docsRegistry, so a
   rename there cannot leave this page stale. */
const BENTO_PICKS = [
  ['pixel-cloud-background', 'hero', 'Drifting pixel-art sky, drawn in WebGL.'],
  ['command-search', 'tall', 'Keyboard-first search and command palette.'],
  ['marbled-fluid-orb', 'small', 'Marbled fluid orb for AI interfaces.'],
  ['todo-list', 'small', 'Task list with spring-loaded transitions.'],
  ['glass-action-dock', 'wide', 'Floating glass navigation dock.'],
  ['kinetic-reel-text', 'small', 'Type that rolls a word at a time.'],
];

export const BENTO = BENTO_PICKS.map(([slug, cell, blurb]) => {
  const found = findComponentBySlug(slug);
  if (!found) throw new Error(`galleryData: unknown component slug "${slug}"`);
  return {
    slug,
    cell,
    blurb,
    title: found.entry.title,
    category: found.category.id,
    load: found.entry.importFn,
  };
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

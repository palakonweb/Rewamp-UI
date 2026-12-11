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

   One per category, so six cards show six different kinds of thing:
   a backdrop, a palette, an orb, a list, a dock and a piece of
   kinetic type.

   Every cell is the same size, so there is nothing to write here but
   the slug - the title, the New flag and the lazy import all come
   from docsRegistry, and a rename there cannot leave this page
   stale. */
const BENTO_PICKS = [
  'pixel-cloud-background',
  'command-search',
  'marbled-fluid-orb',
  'todo-list',
  'glass-action-dock',
  'kinetic-reel-text',
];

export const BENTO = BENTO_PICKS.map((slug) => {
  const found = findComponentBySlug(slug);
  if (!found) throw new Error(`galleryData: unknown component slug "${slug}"`);
  return {
    slug,
    title: found.entry.title,
    isNew: Boolean(found.entry.isNew),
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

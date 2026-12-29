import { categories, findComponentBySlug } from '../docsRegistry';

/* ═══════════════════════════════════════════════════════════════════
   Landing-page data, all of it derived from the real registry so the
   page cannot drift out of date when a component is added.
   ═══════════════════════════════════════════════════════════════════ */

export const REPO_URL = 'https://github.com/palakonweb/Rewamp-UI';
export const X_URL = 'https://x.com/palakonweb';
export const GITHUB_USER_URL = 'https://github.com/palakonweb';

/* The one way to chip in: a coffee. There are no sponsorships or paid
   placements. It sits in the landing nav and the docs rail - never
   dressed in Buy Me a Coffee's yellow, since the chrome stays
   monochrome. */
export const COFFEE_URL = 'https://buymeacoffee.com/palakonweb';

export const COMPONENT_COUNT = categories.reduce((n, c) => n + c.components.length, 0);
export const CATEGORY_COUNT = categories.length;

/* Short labels for the filter rail: the registry's names are written for
   the docs sidebar and are too long for a 30px pill. */
const SHORT_LABEL = {
  'ai-ui': 'UI for AI',
  bgs: 'Backgrounds',
  buttons: 'Buttons',
  toggles: 'Toggles',
  charts: 'Charts',
  loaders: 'Loaders',
  navbars: 'Navbars',
  'search-bars': 'Search',
  cards: 'Cards',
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
   Nine components, and the cell each one takes.

   Nine, on one grid, because the page shows its work once. A masonry wall and a
   bento under it were two grids making the same argument, and the
   wall's filter rail was a catalogue growing inside a landing page -
   /components is the catalogue.

   Picked for range and for what they do when touched: a sky, an orb,
   a globe, a printer, a picture, a dock, a list, a chat bubble and a
   chart.

   Every cell is the same size. `fit` is for a component drawn larger
   than its cell: it is laid out in a cell 1/fit as big and scaled down,
   both live and when it is filmed. The title and the New flag come from docsRegistry, and a
   rename there cannot leave this page stale.

   The cards play recorded clips, not the live components: change a
   pick and re-run `npm run clips -- --only bento` to film it (see
   scripts/record-clips.mjs). A pick with no clip yet falls back to
   its live component. */
const BENTO_PICKS = [
  { slug: 'pixel-cloud-background' },
  { slug: 'marbled-fluid-orb' },
  { slug: 'traffic-globe', fit: 0.37 },
  { slug: 'receipt-printer' },
  { slug: 'dither-reveal', fit: 0.56 },
  { slug: 'glass-stretch-nav', fit: 0.8 },
  { slug: 'liquid-todo', fit: 0.78 },
  { slug: 'long-press-react', fit: 0.85 },
  { slug: 'glow-cash-chart', fit: 0.5 },
];

export const BENTO = BENTO_PICKS.map(({ slug, fit }) => {
  const found = findComponentBySlug(slug);
  if (!found) throw new Error(`galleryData: unknown component slug "${slug}"`);
  return {
    slug,
    fit,
    title: found.entry.title,
    isNew: Boolean(found.entry.isNew),
    category: found.category.id,
    /* No description here. The card is the live component and its
       name, and the line that used to sit under the name was cut when
       the tiles were made equal (see ComponentBento.jsx). Reading it
       from componentDocs pulled all 62KB of the documentation prose
       into the landing page's bundle for a string nothing rendered.
       Put it back with getComponentDoc(slug)?.description if a card
       ever carries a line again - and accept the weight knowingly. */
    categoryName: SHORT_LABEL[found.category.id] ?? found.category.name,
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
   section renders open slots instead.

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
/* ═══════════════════════════════════════════════════════════════════
   The wall, filled from the launch thread (21-22 Sept 2026).

   Every one is a real reply to the launch post, quoted as written
   and linked to the post it came from, so a reader can check any of
   them in one click. The only edit is that emoji are dropped: this
   project does not render them anywhere (AGENTS.md).

   The avatars are the posters' own, reduced to the valley's sixteen
   inks on a three-pixel grid - the page's dither, applied to a face.
   ═══════════════════════════════════════════════════════════════════ */
export const TESTIMONIALS = [
  {
    quote: 'Let\u2019s fu*king go. Components selection is lit.',
    name: 'Kr$na',
    handle: '@krishdotdev',
    avatar: '/images/testimonials/avatars/krishdotdev.webp',
    href: 'https://x.com/krishdotdev/status/2102017721328337390',
  },
  {
    quote: 'Amazing, gonna use it.',
    name: 'Pratyush',
    handle: '@dpratyush02',
    avatar: '/images/testimonials/avatars/dpratyush02.webp',
    href: 'https://x.com/dpratyush02/status/2102079564084391976',
  },
  {
    quote: 'LETSGOOOOOOO COOKED',
    name: 'siddharth',
    handle: '@buildwithsid',
    avatar: '/images/testimonials/avatars/buildwithsid.webp',
    href: 'https://x.com/buildwithsid/status/2102032646352285832',
  },
  {
    quote: 'Personally liked this one.',
    name: 'nikhil',
    handle: '@nick_realm_01',
    avatar: '/images/testimonials/avatars/nick_realm_01.webp',
    href: 'https://x.com/nick_realm_01/status/2102137169934696688',
  },
  {
    quote: 'Too good.',
    name: 'Suryansh',
    handle: '@TheSuryanshD',
    avatar: '/images/testimonials/avatars/TheSuryanshD.webp',
    href: 'https://x.com/TheSuryanshD/status/2102045936491143451',
  },
];

/* How many slots the wall shows while it is empty. */
export const TESTIMONIAL_SLOTS = 6;

import { categories, findComponentBySlug } from '../../docsRegistry';
import { getComponentDoc } from '../../componentDocs';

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
  toggles: 'Toggles',
  cursors: 'Cursors',
  navbars: 'Navbars',
  'search-bars': 'Search',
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
   a backdrop, a palette, an orb, a list, a dock and a switch.

   Every cell is the same size, so there is nothing to write here but
   the slug - the title, the New flag and the lazy import all come
   from docsRegistry, and a rename there cannot leave this page
   stale. */
const BENTO_PICKS = [
  'pixel-cloud-background',
  'command-search',
  'marbled-fluid-orb',
  'liquid-todo',
  'glass-action-dock',
  'theme-sweep-toggle',
];

export const BENTO = BENTO_PICKS.map((slug) => {
  const found = findComponentBySlug(slug);
  if (!found) throw new Error(`galleryData: unknown component slug "${slug}"`);
  return {
    slug,
    title: found.entry.title,
    isNew: Boolean(found.entry.isNew),
    category: found.category.id,
    /* The card now carries a line under its name, the way the writing
       cards do. It comes from the docs so there is one description per
       component and this page cannot drift from it. */
    description: getComponentDoc(slug)?.description ?? '',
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
/* ═══════════════════════════════════════════════════════════════════
   The wall, filled from the launch thread (21-22 Sept 2026).

   Every one is a real reply to the launch post, quoted as written
   and linked to the post it came from, so a reader can check any of
   them in one click. The only edit is that emoji are dropped: this
   project does not render them anywhere (src/Agent.md).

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

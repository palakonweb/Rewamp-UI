import { categories, findComponentBySlug } from '../docsRegistry';

/* ═══════════════════════════════════════════════════════════════════
   Landing-page data, all of it derived from the real registry so the
   page cannot drift out of date when a component is added.
   ═══════════════════════════════════════════════════════════════════ */

export const REPO_URL = 'https://github.com/palakonweb/Rewamp-UI';
export const X_URL = 'https://x.com/palakonweb';
export const GITHUB_USER_URL = 'https://github.com/palakonweb';

/* The small way to chip in. A slot is $50 a month and a commitment;
   this is a one-off coffee, and it is the honest answer for the reader
   who likes the components but is never going to buy a placement. It
   goes in the footer, on /sponsor and in the docs rail - never dressed
   in Buy Me a Coffee's yellow, since the chrome stays monochrome. */
export const COFFEE_URL = 'https://buymeacoffee.com/palakonweb';

/* ── Sponsorship ────────────────────────────────────────────────────
   Five slots, $50 a month each, billed through Dodo Payments.

   Nothing on the site links to the checkout directly. Every "become a
   sponsor" action goes to /sponsor (SPONSOR_PATH), the page that says
   what a slot is, what it costs and where the money goes; the payment
   page is one deliberate click further on, from that page only. A
   reader who clicks "Sponsor" in the nav should land on a page, not on
   somebody's card form. */
export const SPONSOR_PRODUCT_ID = 'pdt_0NuR3vfXDyJIA8OSp0u6k';
export const SPONSOR_SLOT_COUNT = 5;
export const SPONSOR_PRICE = 50;
export const SPONSOR_PRICE_LABEL = `$${SPONSOR_PRICE}/month`;
export const SPONSOR_PATH = '/sponsor';
export const SPONSOR_CHECKOUT_URL = `https://checkout.dodopayments.com/buy/${SPONSOR_PRODUCT_ID}?quantity=1`;

/* What the rest of the site points at. Kept under the old name so every
   existing sponsor action moved to the page in one edit. */
export const SPONSOR_URL = SPONSOR_PATH;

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
   Six components, and the cell each one takes.

   Six because the page now shows its work once. A masonry wall and a
   bento under it were two grids making the same argument, and the
   wall's filter rail was a catalogue growing inside a landing page -
   /components is the catalogue.

   One per category, so six cards show six different kinds of thing:
   a backdrop, a button, an orb, a list, a dock and a switch.

   Every cell is the same size, so there is nothing to write here but
   the slug - the title and the New flag come from docsRegistry, and a
   rename there cannot leave this page stale.

   The cards play recorded clips, not the live components: change a
   pick and re-run `npm run clips -- --only bento` to film it (see
   scripts/record-clips.mjs). A pick with no clip yet falls back to
   its live component. */
const BENTO_PICKS = [
  'pixel-cloud-background',
  'book-a-call-button',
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

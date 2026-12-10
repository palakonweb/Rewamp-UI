import React, { lazy, Suspense, useRef } from 'react';
import { useInView } from 'framer-motion';
import { Link } from 'react-router-dom';

import { USE_CASES } from './galleryData';
import { Reveal } from './galleryBits';

/* ═══════════════════════════════════════════════════════════════════
   Use cases - a bento grid of live components.

   Laid out to the family.co reference: one tall tile on the left, two
   small ones top-right, one wide one beneath them; flat off-white
   tiles at a 26px radius, no border and no shadow; the artwork
   bleeding to the tile's edges where its own radius clips it; and the
   title and prose sitting at the foot.

   What fills the artwork is the departure, and it is the point: each
   tile mounts the real component, running. There is no drawn
   illustration anywhere in this band. A library whose whole promise
   is "try it before you copy it" should not be showing pictures of
   its components on its own landing page - and nothing we could draw
   would be as convincing as a Pixel Cloud actually drifting.

     01 landing pages      Pixel Cloud, raw and full-bleed in the tall
                           tile, which is what a backdrop wants
     02 product interfaces Todo List
     03 AI interfaces      Cat Badge
     04 micro-interactions Pill Hover, in the wide tile

   Each is lazily imported and only mounted as it nears the viewport,
   the same way the wall above does it, so this band costs nothing
   until it is nearly on screen.

   One line of prose per tile. The three component links that used to
   sit under each one are gone: the name plate on the running demo is
   already a link, and the page's whole budget is about two hundred
   words.
   ═══════════════════════════════════════════════════════════════════ */

/* The demos are mounted directly rather than through their docs
   showcases, because a showcase is built for a 4:3 documentation
   card: it brings a max-width, a bordered preview card and, for the
   status components, a grid of every state at once. Dropped into a
   bento tile that produces a letterboxed background and a cropped
   grid of cats.

   So each tile mounts what it actually wants to show:

     · PixelCloud raw and full-bleed, at its own default sky and
       cloud colours, with no card around it
     · the todo list and the button through their showcases, which
       are already just a centred component
     · CatBadge directly, four states rather than nineteen

   galleryData still resolves the slug, so the name plate's title and
   link cannot drift from the registry. */
const PixelCloud = lazy(() => import('../../ui/backgrounds/PixelCloud'));
const TodoList = lazy(() => import('../../ui/TodoListShowcase'));
const CatBadge = lazy(() => import('../../ui/CatBadge'));
const PillHover = lazy(() => import('../../ui/PillHoverShowcase'));

/* PixelCloud's own defaults are greyscale (#6E6E6E to #B7B7B7 sky,
   #F8F8F8 clouds) - the whole component library went monochrome on
   purpose, and its docs page still shows it that way.

   This tile opts out, because a grey sky in a grey tile is no sky at
   all. The values are the landing page's own accent ramp rather than
   an arbitrary blue: --g-ac-500 at the top of the gradient, --g-ac-200
   at the horizon, white clouds. So the tile reads as this page's
   colour, not as a second palette arriving from nowhere - and the
   component's documented default is left alone. */
const PIXEL_CLOUD_SKY = {
  cloudColor: '#ffffff',
  skyTopColor: '#3d9fe8',
  skyBottomColor: '#bfe2ff',
  /* Chunkier than the docs default, because the tile is small and the
     pixel grid is the point of this component. */
  pixelSize: 7,
  count: 6,
  speed: 0.9,
};

/* Four of the nineteen presets: enough to read as a set of states,
   few enough to fit the tile without being cropped. */
const CAT_STATES = ['live', 'loading', 'success', 'inReview'];

function Demo({ index }) {
  if (index === 0) {
    return (
      <div className="g-bn-bleed">
        <PixelCloud {...PIXEL_CLOUD_SKY} />
      </div>
    );
  }

  if (index === 1) return <TodoList />;

  if (index === 2) {
    return (
      <div className="g-bn-cats">
        {CAT_STATES.map((status) => (
          <CatBadge key={status} status={status} theme="light" />
        ))}
      </div>
    );
  }

  return <PillHover />;
}

/* Which cell of the bento each use case takes. */
const CELLS = ['tall', 'small', 'small', 'wide'];

function Tile({ item, cell, index }) {
  const ref = useRef(null);
  /* Mount a little before the tile arrives, so the first frame of the
     component's animation is not the thing that slides into view. */
  const inView = useInView(ref, { once: true, margin: '400px 0px' });
  return (
    <article ref={ref} className={`g-bn-tile g-bn-tile--${cell}`}>
      <div className="g-bn-art">
        {/* preserve-bg: these showcases bring their own surface, and
            for a background component that surface IS the component.
            prompt-embed hides the showcase's own copy-the-prompt
            footer, which belongs on the docs page, not here. */}
        <div className="g-bn-stage prompt-embed preserve-bg">
          <Suspense fallback={null}>{inView ? <Demo index={index} /> : null}</Suspense>
        </div>

        {/* The name of the thing actually running, as a link to it.
            Above the demo on z-index, below it in reading order. */}
        <Link to={`/components/${item.demo}`} className="g-bn-plate">
          {item.demoTitle}
        </Link>
      </div>

      <div className="g-bn-text">
        <p className="g-bn-kicker">
          <span className="tabular-nums">{item.n}</span> / {item.kicker}
        </p>
        <h3 className="g-bn-name">{item.title}</h3>
        <p className="g-bn-copy">{item.copy}</p>
      </div>
    </article>
  );
}

export function UseCaseBento() {
  return (
    <section
      id="use-cases"
      className="mx-auto w-full max-w-[1240px] px-4 pb-24 sm:px-8 md:pb-32"
    >
      <Reveal>
        <div className="g-bn-head">
          <div>
            <p className="g-eyebrow">Made for what you&rsquo;re building</p>
            <h2 className="g-bn-title">From landing pages to complex interfaces.</h2>
          </div>
          <p className="g-bn-lede">
            Four jobs, and the components that do them.
          </p>
        </div>
      </Reveal>

      <Reveal delay={80}>
        <div className="g-bn-grid">
          {USE_CASES.map((item, i) => (
            <Tile key={item.n} item={item} cell={CELLS[i]} index={i} />
          ))}
        </div>
      </Reveal>
    </section>
  );
}

export default UseCaseBento;

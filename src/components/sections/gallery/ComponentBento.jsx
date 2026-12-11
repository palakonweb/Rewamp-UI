import React, { lazy, Suspense, useRef } from 'react';
import { useInView } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

import { BENTO, COMPONENT_COUNT } from './galleryData';
import { Reveal } from './galleryBits';

/* ═══════════════════════════════════════════════════════════════════
   The bento - six components, running, and one way out.

   This replaces two bands. The page used to carry a filtered masonry
   wall and then a bento under it, which was two grids making the
   same argument twice, and the wall's filter rail was a catalogue
   growing inside a landing page. /components is the catalogue; this
   is the invitation.

   Six cells on a three-column grid:

     ┌───────────────┬───────┐
     │               │ tall  │   hero  Pixel Cloud, full bleed
     │     hero      │       │   tall  Command Search
     │               ├───────┤   small Marbled Fluid Orb
     ├───────┬───────┤ small │   small Todo List
     │ small │ small │       │   wide  Glass Action Dock
     └───────┴───────┴───────┘   small Kinetic Reel Text

   Each tile is the real component, mounted lazily as it nears the
   viewport, bleeding to all four edges. The only chrome is the name
   plate, which appears on hover and is the link to the component's
   page - the tile itself is not a link, so drags and clicks reach
   the live component inside it.
   ═══════════════════════════════════════════════════════════════════ */

const LAZY = BENTO.reduce((acc, item) => {
  acc[item.slug] = lazy(item.load);
  return acc;
}, {});

function Tile({ item }) {
  const ref = useRef(null);
  /* Mount a little before the tile arrives, so the first frame of the
     component's animation is not what slides into view. */
  const inView = useInView(ref, { once: true, margin: '400px 0px' });
  const Demo = LAZY[item.slug];

  return (
    <article ref={ref} className={`g-cb-tile g-cb-tile--${item.cell}`}>
      {/* preserve-bg: these showcases bring their own surface, and for
          a background component that surface IS the component.
          prompt-embed hides the showcase's own copy-the-prompt
          footer, which belongs on the docs page, not here. */}
      <div className="g-cb-stage prompt-embed preserve-bg">
        <Suspense fallback={null}>{inView ? <Demo /> : null}</Suspense>
      </div>

      <Link to={`/components/${item.slug}`} className="g-cb-plate">
        <b>{item.title}</b>
        <i>{item.blurb}</i>
      </Link>
    </article>
  );
}

export function ComponentBento() {
  return (
    <section
      id="gallery"
      className="mx-auto w-full max-w-[1240px] px-4 pb-24 sm:px-8 md:pb-32"
    >
      <Reveal>
        <div className="g-bn-head">
          <div>
            <p className="g-eyebrow">The components</p>
            <h2 className="g-bn-title">Built to be explored.</h2>
          </div>
          <p className="g-bn-lede">
            Every one is running live, not a screenshot. Try it, then copy it.
          </p>
        </div>
      </Reveal>

      <Reveal delay={80}>
        <div className="g-cb-grid">
          {BENTO.map((item) => (
            <Tile key={item.slug} item={item} />
          ))}
        </div>
      </Reveal>

      <Reveal delay={140}>
        <div className="g-cb-act">
          <Link to="/components" className="g-btn">
            Browse more
            <ArrowRight size={16} strokeWidth={2.5} aria-hidden="true" />
          </Link>
          <p className="g-meta">All {COMPONENT_COUNT} components, in one place.</p>
        </div>
      </Reveal>
    </section>
  );
}

export default ComponentBento;

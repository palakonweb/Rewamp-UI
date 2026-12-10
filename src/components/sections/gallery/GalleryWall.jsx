import React, { lazy, Suspense, useRef } from 'react';
import { useInView } from 'framer-motion';
import { Link } from 'react-router-dom';

import { COMPONENT_COUNT, WALL } from './galleryData';

/* ═══════════════════════════════════════════════════════════════════
   The wall - the components gallery, sitting where the browser mock
   used to sit: directly under the hero statement, rising out of the
   fold and dissolving back into the page at its bottom edge.

   There is no filter rail and no caption chrome. Each tile is the
   real component, mounted lazily as it nears the viewport, bleeding
   to all four edges of a borderless 16px block. The only affordance
   is the whole tile: hovering lifts it, clicking opens its page.

   The bottom of the wall is masked into the page background (see
   .g-wall-fade in gallery.css) with one quiet action floating over
   the fade - the same soft dissolve the hero mock had, now carrying
   the gallery instead of a screenshot.
   ═══════════════════════════════════════════════════════════════════ */

const LAZY = WALL.reduce((acc, work) => {
  acc[work.slug] = lazy(work.load);
  return acc;
}, {});

function Stage() {
  return <div className="h-full w-full bg-[var(--g-bg-3)]" />;
}

function WallTile({ work }) {
  const ref = useRef(null);
  /* Mount a little before the tile arrives, so the first frame of its
     animation is not the thing the user sees sliding in. */
  const inView = useInView(ref, { once: true, margin: '400px 0px' });
  const Showcase = LAZY[work.slug];

  return (
    <article ref={ref} className={`g-wall-tile ${work.aspect}`}>
      <div className="g-tile-stage prompt-embed preserve-bg">
        <Suspense fallback={<Stage />}>{inView ? <Showcase /> : <Stage />}</Suspense>
      </div>

      {/* Name plate: the tile itself is not a link, so drags and
          clicks reach the live component inside it. The description
          rides with the name - it is the only prose about an
          individual component anywhere on this page. */}
      <Link to={`/components/${work.slug}`} className="g-wall-name">
        <b>{work.title}</b>
        <i>{work.blurb}</i>
      </Link>
    </article>
  );
}

export function GalleryWall() {
  return (
    /* The band carries the hero's surface at its top and the page's
       white at its bottom, so the wall and the sections under it are
       one continuous field rather than two blocks meeting on a line. */
    <section
      id="gallery"
      className="relative"
      style={{
        background:
          'linear-gradient(to bottom, var(--g-bg-2) 0%, var(--g-bg-2) 62%, var(--g-bg) 100%)',
      }}
    >
      <div className="g-wall-fade">
        <div className="mx-auto w-full max-w-[1240px] px-4 pt-16 sm:px-8 md:pt-24">
          {/* The band's one heading. The wall is the page's proof, and
              until now it arrived without a word of explanation. */}
          <div className="g-bn-head mb-12 md:mb-16">
            <div>
              <p className="g-eyebrow">The component library</p>
              <h2 className="g-bn-title">Built to be explored.</h2>
            </div>
            <p className="g-bn-lede">
              Every one is running live, not a screenshot. Try it, then copy it.
            </p>
          </div>

          <div className="g-wall columns-1 sm:columns-2 lg:columns-3">
            {WALL.map((work) => (
              <WallTile key={work.slug} work={work} />
            ))}
          </div>
        </div>
      </div>

      {/* The one action, floating over the dissolve. */}
      <div className="relative z-10 -mt-24 flex flex-col items-center gap-3 pb-20 md:-mt-28 md:pb-28">
        <Link
          to="/components"
          className="inline-flex h-12 items-center rounded-full border border-[var(--g-line-2)] bg-white px-6 text-[14.5px] font-bold text-[var(--g-ink)] shadow-[0_10px_30px_-14px_rgba(0,0,0,0.35)] transition-colors hover:border-[var(--g-ink)]"
        >
          Browse all {COMPONENT_COUNT} components
        </Link>
        <p className="g-meta">Backgrounds, buttons, navigation, text and AI interfaces.</p>
      </div>
    </section>
  );
}

export default GalleryWall;

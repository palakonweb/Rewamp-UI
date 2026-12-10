import React, { lazy, Suspense, useMemo, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';

import { COMPONENT_COUNT, WALL, WALL_FILTERS } from './galleryData';

/* ═══════════════════════════════════════════════════════════════════
   The wall - a filtered masonry of live components, directly under
   the hero.

   Rebuilt to the memorabl.es reference: a pill rail of categories
   across the top with the sort control pushed to the right, and
   under it a borderless masonry of tiles that bleed to all four
   edges, with no caption chrome until you hover.

   Three departures from the reference, each deliberate:

     · The tiles are live components, not images. That is why the
       wall is twenty-five and not the whole archive - every tile is
       a mounted React component and several are WebGL.
     · It is light. The reference is pure black; this page is its
       inverse throughout, which is a decision recorded at the top of
       gallery.css.
     · The reference's "..." button is not here. It opens options
       this site does not have, and a control that does nothing is
       worse than one less control.

   Filtering unmounts the tiles it hides, rather than hiding them
   with CSS: a hidden canvas still runs. Switching filters is
   therefore how you get the heavy ones to let go of their contexts.
   ═══════════════════════════════════════════════════════════════════ */

const LAZY = WALL.reduce((acc, work) => {
  acc[work.slug] = lazy(work.load);
  return acc;
}, {});

const SORTS = [
  { id: 'featured', label: 'Featured' },
  { id: 'newest', label: 'Newest' },
  { id: 'az', label: 'A – Z' },
];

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
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('featured');

  const shown = useMemo(() => {
    const list = filter === 'all' ? [...WALL] : WALL.filter((w) => w.category === filter);

    if (sort === 'az') return list.sort((a, b) => a.title.localeCompare(b.title));
    if (sort === 'newest') {
      /* Newest first, and inside each group the curated order, so the
         sort is stable and not alphabetical-by-accident. */
      return list.sort((a, b) => Number(b.isNew) - Number(a.isNew) || a.rank - b.rank);
    }
    return list.sort((a, b) => a.rank - b.rank);
  }, [filter, sort]);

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
        <div className="mx-auto w-full max-w-[1240px] px-4 pt-14 sm:px-8 md:pt-20">
          {/* ── The rail ── */}
          <div className="g-rail">
            <div className="g-rail-pills" role="tablist" aria-label="Filter components">
              {WALL_FILTERS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={filter === tab.id}
                  data-active={filter === tab.id ? 'true' : 'false'}
                  className="g-rail-pill"
                  onClick={() => setFilter(tab.id)}
                >
                  {tab.label}
                  <span className="g-rail-count">{tab.count}</span>
                </button>
              ))}
            </div>

            {/* A native select, styled: it gets keyboard support, the
                platform's own menu on touch, and correct behaviour at
                the edge of the viewport for free. */}
            <div className="g-rail-sort">
              <select
                aria-label="Sort components"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                {SORTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} strokeWidth={2.4} aria-hidden="true" />
            </div>
          </div>

          {/* ── The masonry ── */}
          <div className="g-wall mt-8 columns-1 sm:columns-2 lg:columns-3">
            {shown.map((work) => (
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

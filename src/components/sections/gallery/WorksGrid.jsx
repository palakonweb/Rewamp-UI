import React, { lazy, Suspense, useMemo, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

import { COMPONENT_COUNT, WORKS } from './galleryData';

/* ═══════════════════════════════════════════════════════════════════
   Works - the masonry wall.

   The reference fills this with video thumbnails; here every tile is
   the real component, mounted lazily when it nears the viewport, so
   first paint never pays for six interactive demos.

   Tiles are borderless with a 16px radius and the demo bleeding to
   all four edges, exactly as in the reference. The caption is an
   overlay that fades in on hover (and is simply always visible on
   touch, where there is no hover) - the tile itself is not a link, so
   drags and clicks reach the component inside it.

   Three columns rather than the reference's four: these are live
   interfaces, not thumbnails, and they need about 400-500px of width
   to read as the real thing.
   ═══════════════════════════════════════════════════════════════════ */

const LAZY = WORKS.reduce((acc, work) => {
  acc[work.slug] = lazy(work.load);
  return acc;
}, {});

function StageSkeleton() {
  return <div className="h-full w-full bg-[var(--g-bg-3)]" />;
}

function WorkTile({ work }) {
  const ref = useRef(null);
  /* Mount a little before the tile arrives, so the first frame of its
     animation is not the thing the user sees sliding in. */
  const inView = useInView(ref, { once: true, margin: '350px 0px' });
  const Showcase = LAZY[work.slug];

  return (
    <article ref={ref} className={`g-tile ${work.aspect}`}>
      <div className="g-tile-stage prompt-embed preserve-bg">
        <Suspense fallback={<StageSkeleton />}>{inView ? <Showcase /> : <StageSkeleton />}</Suspense>
      </div>

      <div className="g-tile-cap">
        <div className="min-w-0">
          <h3 className="truncate text-[15px] font-bold tracking-[-0.02em] text-white">
            {work.title}
          </h3>
          <p className="mt-0.5 text-[12.5px] font-medium text-white/70">
            {work.category} · {work.note}
          </p>
        </div>

        <Link to={`/components/${work.slug}`} className="g-tile-open shrink-0">
          Code
          <ArrowUpRight size={13} strokeWidth={2.5} />
        </Link>
      </div>
    </article>
  );
}

export function WorksGrid() {
  const [filter, setFilter] = useState('All');

  /* Only the categories actually represented on the wall become
     filters - a pill that filters to nothing is a dead control. */
  const filters = useMemo(() => {
    const counts = new Map();
    WORKS.forEach((w) => counts.set(w.category, (counts.get(w.category) ?? 0) + 1));
    return [['All', WORKS.length], ...counts.entries()];
  }, []);

  const shown = filter === 'All' ? WORKS : WORKS.filter((w) => w.category === filter);

  return (
    <section id="works" className="mx-auto w-full max-w-[1680px] px-4 pt-14 sm:px-8 md:pt-20 xl:px-16">
      {/* ── Filter rail ── */}
      <div className="mb-7 flex items-center justify-between gap-6">
        <div className="no-scrollbar -mx-2 flex items-center gap-1 overflow-x-auto px-2 py-1">
          {filters.map(([label, count]) => (
            <button
              key={label}
              type="button"
              onClick={() => setFilter(label)}
              aria-pressed={filter === label}
              className="g-filter"
            >
              {label}
              {label === 'All' ? <span className="g-filter-count">{count}</span> : null}
            </button>
          ))}
        </div>

        <Link
          to="/components"
          className="g-filter shrink-0 !text-[var(--g-ink)] hover:underline"
          style={{ fontWeight: 700 }}
        >
          All {COMPONENT_COUNT}
          <ArrowUpRight size={15} strokeWidth={2.5} />
        </Link>
      </div>

      {/* ── Masonry wall ── */}
      <div className="g-masonry columns-1 sm:columns-2 lg:columns-3">
        {shown.map((work) => (
          <WorkTile key={work.slug} work={work} />
        ))}
      </div>
    </section>
  );
}

export default WorksGrid;

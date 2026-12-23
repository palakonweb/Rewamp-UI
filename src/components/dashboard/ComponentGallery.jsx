import React, { Suspense, useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

import { categories } from '../docsRegistry';
import { ClipVideo } from '../clips/ClipVideo';
import { galleryClip } from '../clips/clips';

/* ═══════════════════════════════════════════════════════════════════
   ComponentGallery - every component, running, on one page.

   /components used to open on whichever component happened to be
   first in the registry, which made the archive feel like a single
   detail page with a long list beside it. This is the archive: a
   two-column grid of cards, each one the component itself running
   inside a panel, with its name, its one-line description and a way
   through to its page.

   Seventy-odd live components cannot all mount at once - several of
   them are WebGL canvases, and the ones that are not still animate.
   So each card watches its own position: it mounts its component
   when it comes within a screen of the viewport and drops it again
   once it is two screens away, which keeps the number of running
   demos to roughly what is on screen.

   The showcases are built for a full stage, so each one is rendered
   at its natural size inside a fixed 16:10 box and scaled down to
   fit. Scaling rather than reflowing is deliberate: a component
   squeezed into a card lays itself out differently and then the
   card is no longer showing what the component actually is.

   Now a tile plays a recording instead, where one exists: the same
   stage, filmed in this theme with a pointer using it (see
   src/components/clips). A tile was always a picture - the component
   is not clickable in here - so a clip shows more (the hover, the
   press) for far less: one paused video per tile instead of a
   canvas and an animation loop each. Everything below still runs for
   a component with no clip yet.
   ═══════════════════════════════════════════════════════════════════ */

/** The stage every tile renders at, before it is scaled to fit. */
const STAGE = { w: 680, h: 425 };

/** Mounts its children only while they are near the viewport. */
function WhenNear({ children, placeholder }) {
  const ref = useRef(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const watch = new IntersectionObserver(
      ([entry]) => setNear(entry.isIntersecting),
      { rootMargin: '100% 0px' }
    );
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  return (
    <div ref={ref} className="w-full h-full">
      {near ? children : placeholder}
    </div>
  );
}

function Card({ entry, theme, onOpen }) {
  const dark = theme !== 'light';
  const [clipFailed, setClipFailed] = useState(false);
  const clip = clipFailed ? null : galleryClip(entry.slug, dark ? 'dark' : 'light');

  /* The fit has to be measured. A container query cannot do it: scale()
     takes a number, and calc(100cqw / 680) is a length divided by a
     number, which is still a length - the declaration is invalid and
     the stage renders at full size inside the tile, showing its
     top-left corner. One observer per card, which is cheap next to
     what the components themselves cost.

     Fitting to the tile's width alone was not enough. A showcase that
     asks for more than the stage's 425px - a 550px desktop frame, a
     640px carousel, a card stack that derives its height from its own
     aspect ratio - overflowed it, and the tile clipped the overflow:
     the component came out half cut. So the reach of the showcase is
     measured too, and whichever axis runs out first sets the scale.

     offsetHeight, not getBoundingClientRect: offset sizes are layout
     px and ignore the transform, so reading them cannot feed the scale
     back into its own input. Only the top of the tree is walked. An
     over-tall showcase declares its height on its own root or on the
     panel just inside it, while the elements that would make walking
     expensive - a thousand-span ASCII grid, a field of dots - sit
     deeper than this ever looks. */
  const stageRef = useRef(null);
  const boxRef = useRef(null);
  const [scale, setScale] = useState(0);
  /* A tile playing a clip has no stage to measure. Keyed on this, so a
     clip that fails after mount still gets its live stage fitted. */
  const live = !clip;

  useEffect(() => {
    const tile = stageRef.current;
    const box = boxRef.current;
    if (!live || !tile || !box) return undefined;

    const reach = () => {
      let width = STAGE.w;
      let height = STAGE.h;

      const walk = (el, depth) => {
        for (const child of el.children) {
          width = Math.max(width, child.offsetWidth || 0);
          height = Math.max(height, child.offsetHeight || 0);
          if (depth > 0) walk(child, depth - 1);
        }
      };
      walk(box, 2);

      return { width, height };
    };

    const fit = () => {
      const { width, height } = reach();
      setScale(Math.min(tile.clientWidth / width, tile.clientHeight / height));
    };

    /* The showcase is lazy: at this point the box is usually still empty,
       and the box's own size never changes, so a ResizeObserver on it
       would never fire. The mutation is the signal - the chunk resolves,
       the showcase's root is attached as the box's one child, and only
       then is there anything to measure. */
    let queued = 0;
    const soon = () => {
      cancelAnimationFrame(queued);
      queued = requestAnimationFrame(fit);
    };

    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(tile);
    const mounted = new MutationObserver(soon);
    mounted.observe(box, { childList: true });

    return () => {
      cancelAnimationFrame(queued);
      watch.disconnect();
      mounted.disconnect();
    };
  }, [live]);

  return (
    /* The writing cards on the portfolio: a thin tray with real padding
       round an inset preview, a soft drop shadow under it, and a small
       lift on hover. */
    <article
      className={`group relative flex flex-col rounded-[28px] p-2.5 border transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 motion-reduce:hover:translate-y-0 ${
        dark
          ? 'border-white/[0.08] bg-[#141414] shadow-[0_8px_24px_-12px_rgb(0_0_0/0.6)] hover:border-white/[0.16] hover:shadow-[0_14px_30px_-12px_rgb(0_0_0/0.75)]'
          : 'border-black/[0.07] bg-white shadow-[0_8px_24px_-12px_rgb(0_0_0/0.18)] hover:border-black/[0.14] hover:shadow-[0_14px_30px_-12px_rgb(0_0_0/0.25)]'
      }`}
    >
      {/* ── The component, running ── */}
      {/* A plain element, not a button: half of these components have
          buttons of their own, and a button inside a button is invalid
          HTML. What makes the tile clickable is the stretched link
          below it, laid over the top. */}
      <div
        ref={stageRef}
        className={`g-gal-stage relative block w-full aspect-[16/10] overflow-hidden rounded-[20px] ${
          dark
            ? 'bg-[#0F0F0F] shadow-[inset_0_14px_24px_-18px_rgb(0_0_0/0.9)]'
            : 'bg-[#F5F5F5] shadow-[inset_0_14px_24px_-18px_rgb(0_0_0/0.18)]'
        }`}
      >
        {clip ? (
          <>
            <ClipVideo
              src={clip.src}
              poster={clip.poster}
              className="absolute inset-0 h-full w-full object-cover"
              onFail={() => setClipFailed(true)}
            />
            {/* The tile's inset shadow paints under its content, and the
                clip fills the tile; this lays it back over the top. */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 rounded-[20px] ${
                dark
                  ? 'shadow-[inset_0_14px_24px_-18px_rgb(0_0_0/0.9)]'
                  : 'shadow-[inset_0_14px_24px_-18px_rgb(0_0_0/0.18)]'
              }`}
            />
          </>
        ) : (
        <WhenNear
          placeholder={
            <div className="w-full h-full animate-pulse"
              style={{ background: dark ? '#161616' : '#EFEFEF' }} />
          }
        >
          {/* The stage: the showcase at its own size, scaled to the card.
              pointer-events are off so the whole tile stays one click
              target - the component is a picture here, and its real
              controls are on its own page. */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none [&_.blur-3xl]:hidden">
            {/* The virtual stage a tile renders at. The detail page's
                1000px made the small components - an orb, a badge, a
                status pill - vanish into the middle of a tile; 680 is
                close enough to a card's own width that a background
                still fills it and a pill still reads. */}
            {/* Pinned to the tile's centre and scaled about it. Centring
                it with grid instead put the unscaled 680px box's own
                centre wherever the overflow left it, and the scaled
                result landed outside the tile entirely. */}
            <div
              ref={boxRef}
              className="absolute left-1/2 top-1/2"
              style={{
                width: STAGE.w,
                height: STAGE.h,
                transform: `translate(-50%, -50%) scale(${scale || 0.44})`,
                transformOrigin: 'center',
              }}
            >
              <Suspense fallback={null}>
                <entry.Component />
              </Suspense>
            </div>
          </div>
        </WhenNear>
        )}

        <a
          href={`/components/${entry.slug}`}
          onClick={(e) => {
            e.preventDefault();
            onOpen(entry.slug);
          }}
          aria-label={`Open ${entry.title}`}
          className="absolute inset-0 z-10 cursor-pointer"
        />
      </div>

      {/* ── Its name, its line, and the way through ── */}
      <div className="flex flex-1 flex-col px-3 pb-3 pt-5">
        <div className="flex items-start gap-4">
          <div className="min-w-0 flex-1">
            <h3
              className={`g-gal-name text-[18px] font-semibold leading-[1.3] tracking-[-0.01em] ${
                dark ? 'text-white' : 'text-neutral-900'
              }`}
            >
              {entry.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={() => onOpen(entry.slug)}
            tabIndex={-1}
            aria-hidden="true"
            className={`shrink-0 w-9 h-9 rounded-full grid place-items-center transition-colors cursor-pointer ${
              dark
                ? 'bg-white/[0.06] text-neutral-400 group-hover:bg-white group-hover:text-black'
                : 'bg-neutral-100 text-neutral-500 group-hover:bg-neutral-900 group-hover:text-white'
            }`}
          >
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </article>
  );
}

/**
 * `embedded` drops the tile's own scroll container and page padding, for when
 * the gallery sits inside a document column that scrolls on its own (the docs
 * shell's index page) rather than filling a fixed viewport.
 */
export default function ComponentGallery({ theme = 'dark', onOpen, query = '', embedded = false }) {
  const dark = theme !== 'light';
  const needle = query.trim().toLowerCase();

  const groups = categories
    .map((cat) => ({
      ...cat,
      components: needle
        ? cat.components.filter((c) => c.title.toLowerCase().includes(needle))
        : cat.components,
    }))
    .filter((cat) => cat.components.length);

  const total = groups.reduce((n, c) => n + c.components.length, 0);

  return (
    <div
      className={
        embedded
          ? 'w-full'
          : 'w-full h-full overflow-y-auto no-scrollbar px-4 pt-16 pb-16 sm:px-8 sm:pt-8 lg:px-12'
      }
    >
      <div className="mx-auto w-full max-w-[1080px]">
        <header className="mb-8">
          <p
            className={`text-[11px] font-bold uppercase tracking-[0.14em] ${
              dark ? 'text-neutral-500' : 'text-neutral-400'
            }`}
          >
            The archive
          </p>
          <h1
            className={`g-gal-name mt-2 text-[28px] sm:text-[34px] font-bold tracking-[-0.03em] ${
              dark ? 'text-white' : 'text-neutral-900'
            }`}
          >
            {total} components, all running.
          </h1>
          <p className={`mt-2 text-[14px] ${dark ? 'text-neutral-400' : 'text-neutral-500'}`}>
            Every tile is the real component, not a screenshot. Open one for its code.
          </p>
        </header>

        {groups.map((cat) => (
          <section key={cat.id} className="mb-12">
            <div className="mb-4 flex items-baseline gap-3">
              <h2
                className={`g-gal-name text-[15px] font-bold uppercase tracking-[0.1em] ${
                  dark ? 'text-neutral-300' : 'text-neutral-600'
                }`}
              >
                {cat.name}
              </h2>
              <span className={`text-[12px] ${dark ? 'text-neutral-600' : 'text-neutral-400'}`}>
                {cat.components.length}
              </span>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              {cat.components.map((entry) => (
                <Card
                  key={entry.slug}
                  entry={entry}
                  theme={theme}
                  onOpen={onOpen}
                />
              ))}
            </div>
          </section>
        ))}

        {!groups.length ? (
          <p className={`py-20 text-center text-[14px] ${dark ? 'text-neutral-500' : 'text-neutral-400'}`}>
            Nothing matches “{query}”.
          </p>
        ) : null}
      </div>
    </div>
  );
}

import React, { lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';

import { COMPONENT_COUNT } from './galleryData';
import { PillNav } from './PillNav';
import { DitherSurface } from './DitherSurface';

/* The hero's action is Pill Hover from the library itself. Lazy, so
   the glass button's stylesheet is not in the first bundle. The page
   keeps its shape and its glass, and swaps its light sweep for the
   dither every other action carries - see .g-hero-cta. */
const PillHover = lazy(() => import('../../ui/PillHover'));

/* ═══════════════════════════════════════════════════════════════════
   Hero - a two-line statement with one word drawn as a text
   selection, one line of sub-copy, and one action: Pill Hover, taken
   from the library it is selling. Nothing else: the gallery
   itself (GalleryWall) is what rises out of the fold underneath, so
   the hero hands the page straight to the work.

   The fold sits on a faint vertical rule grid that fades out before
   it reaches the content, so the type never fights it.
   ═══════════════════════════════════════════════════════════════════ */
/* The pill's ramp: the valley's day sky - the deep blue behind the
   mountains, the lighter blue above them and the violet the clouds
   carry. White sits on it at 4:1 at worst with the veil, which is
   the bar for a headline this size. */
const PILL_RAMP = [4, 6, 2, 9, 8];

export function GalleryHero() {
  const navigate = useNavigate();

  return (
    <header className="g-hero relative isolate overflow-hidden pt-32 md:pt-40">
      {/* Vertical rule grid + top wash */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            'repeating-linear-gradient(to right, rgba(0,0,0,0.045) 0 1px, transparent 1px 120px)',
          maskImage: 'linear-gradient(to bottom, transparent, #000 18%, #000 70%, transparent)',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent, #000 18%, #000 70%, transparent)',
        }}
      />

      <PillNav />

      <div className="relative mx-auto w-full max-w-[1240px] px-4 text-center sm:px-8">
        {/* Statement. "Interactions" carries the selection draw, since
            it is the word the whole library is about. The badge and
            the keyword chip that used to sit above it are gone: the
            fold now opens on the sentence. */}
        <h1 className="mx-auto max-w-[17ch] text-[clamp(2.3rem,5.6vw,4.4rem)] leading-[1.08] text-[var(--g-ink)]">
          Beautiful{' '}
          {/* The word the library is about, set in white in a pill
              carrying the valley by day, dithered. It was a drag
              selection before; the pill says the same thing in the
              page's own language. */}
          <span className="g-ink-pill">
            <DitherSurface palette="day" ramp={PILL_RAMP} cell={3} bias={0.46} speed={0.8} />
            <span className="g-ink-pill-word">interactions</span>
          </span>
          .
          <br className="hidden sm:block" /> Built for React.
        </h1>

        <p className="mx-auto mt-6 max-w-[42ch] text-[16px] leading-relaxed text-[var(--g-ink-2)]">
          {COMPONENT_COUNT} animated React components. Copy the code, make it yours.
        </p>

        {/* One action, and it is one of the library's own components -
            Pill Hover, the glass button, doing the page's only job.
            Its own specular sweep is turned off here and the page's
            dither wipe takes its place, so every action on the page
            answers the pointer the same way.

            PillHover renders a <button>, so the route is pushed with
            useNavigate rather than wrapped in a <Link>: a button
            inside an anchor is invalid HTML. The cost is that this
            action cannot be middle-clicked into a new tab; the nav's
            "Components" link above it can, and does. */}
        <div className="mt-10 flex justify-center">
          <Suspense fallback={<span className="block h-[84px]" />}>
            <PillHover
              label="Explore components"
              className="g-hero-cta g-spark"
              onClick={() => navigate('/components')}
            />
          </Suspense>
        </div>

      </div>

    </header>
  );
}

export default GalleryHero;

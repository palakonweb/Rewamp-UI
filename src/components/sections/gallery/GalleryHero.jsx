import React from 'react';
import { Link } from 'react-router-dom';

import { COMPONENT_COUNT } from './galleryData';
import { PillNav } from './PillNav';

/* Four-point sparkle. Drawn inline rather than taken from an icon set
   so the star's waist matches the badge's optical weight. */
function Sparkle({ size = 26 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 0c.5 6.1 5.9 11.5 12 12-6.1.5-11.5 5.9-12 12-.5-6.1-5.9-11.5-12-12C6.1 11.5 11.5 6.1 12 0Z" />
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   Hero - badge, keyword chip, two-line statement with one word drawn
   as a text selection, one line of sub-copy, one dark action.
   Nothing else: the gallery
   itself (GalleryWall) is what rises out of the fold underneath, so
   the hero hands the page straight to the work.

   The fold sits on a faint vertical rule grid that fades out before
   it reaches the content, so the type never fights it.
   ═══════════════════════════════════════════════════════════════════ */
export function GalleryHero() {
  return (
    <header className="relative isolate overflow-hidden bg-[var(--g-bg-2)] pt-32 md:pt-40">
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
        {/* Badge */}
        <div className="mx-auto flex h-[58px] w-[58px] items-center justify-center rounded-[18px] border border-black/[0.04] bg-white text-[var(--g-ink)] shadow-[0_14px_34px_-12px_rgba(0,0,0,0.25)]">
          <Sparkle />
        </div>

        {/* The keyword line, above the statement: it is what the page
            is, in the words someone would search for. */}
        <p className="g-hero-kicker">Free &amp; open-source React component library</p>

        {/* Statement. "Interactions" carries the selection draw, since
            it is the word the whole library is about. */}
        <h1 className="mx-auto mt-5 max-w-[17ch] text-[clamp(2.3rem,5.6vw,4.4rem)] leading-[1.08] text-[var(--g-ink)]">
          Beautiful{' '}
          <span className="g-select">
            <span aria-hidden className="g-select-band" />
            <span className="g-select-word">interactions</span>
          </span>
          .
          <br className="hidden sm:block" /> Built for React.
        </h1>

        <p className="mx-auto mt-6 max-w-[42ch] text-[16px] leading-relaxed text-[var(--g-ink-2)]">
          {COMPONENT_COUNT} animated React components. Copy the code, make it yours.
        </p>

        {/* One action. GitHub is already in the nav, the footer and
            the closing block; a second button here only splits the
            one decision the hero is asking for. */}
        <div className="mt-9 flex justify-center">
          <Link
            to="/components"
            className="inline-flex h-[58px] items-center rounded-[16px] bg-[#0b0b0b] px-8 text-[17px] font-medium text-white shadow-[0_18px_40px_-14px_rgba(0,0,0,0.6)] transition-transform duration-200 hover:-translate-y-0.5"
          >
            Explore components
          </Link>
        </div>

      </div>

    </header>
  );
}

export default GalleryHero;

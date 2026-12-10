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
   Hero - badge, two-line statement with one word drawn as a text
   selection, sub-copy, one dark action. Nothing else: the gallery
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

        {/* Statement */}
        <h1 className="mx-auto mt-9 max-w-[16ch] text-[clamp(2.3rem,5.6vw,4.4rem)] leading-[1.08] text-[var(--g-ink)]">
          The complete React
          <br className="hidden sm:block" />{' '}
          <span className="g-select">
            <span aria-hidden className="g-select-band" />
            <span className="g-select-word">interaction</span>
          </span>{' '}
          library
        </h1>

        <p className="mx-auto mt-7 max-w-[54ch] text-[15.5px] leading-relaxed text-[var(--g-ink-2)]">
          Complexity doesn&apos;t ship products - <strong className="font-bold text-[var(--g-ink)]">motion that works does</strong>.{' '}
          {COMPONENT_COUNT} physics-accurate components you{' '}
          <strong className="font-bold text-[var(--g-ink)]">copy into your codebase</strong> and{' '}
          <strong className="font-bold text-[var(--g-ink)]">own outright</strong>.
        </p>

        <div className="mt-9 flex justify-center">
          <Link
            to="/components"
            className="inline-flex h-[58px] items-center rounded-[16px] bg-[#0b0b0b] px-8 text-[17px] font-medium text-white shadow-[0_18px_40px_-14px_rgba(0,0,0,0.6)] transition-transform duration-200 hover:-translate-y-0.5"
          >
            Browse the library
          </Link>
        </div>
      </div>

    </header>
  );
}

export default GalleryHero;

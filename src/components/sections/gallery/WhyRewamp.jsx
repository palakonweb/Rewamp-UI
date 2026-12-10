import React, { lazy, Suspense } from 'react';

import { COMPONENT_COUNT } from './galleryData';

/* The filled first card runs a real component rather than showing a
   picture of one - the whole argument of the section in one tile. */
const DitherStatusShowcase = lazy(() => import('../../ui/DitherStatusShowcase'));

/* ═══════════════════════════════════════════════════════════════════
   Why - a split header over a four-up row.

   Card 01 is a filled visual card; 02 to 04 are numbered, with a
   large faint line-art glyph above the copy. Glyphs are inline SVG on
   a 120-unit box so their stroke weight stays identical.
   ═══════════════════════════════════════════════════════════════════ */

function GlyphOwn() {
  return (
    <svg width="112" height="112" viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M60 18 100 40v40L60 102 20 80V40Z" />
      <path d="M60 42 80 53v22L60 86 40 75V53Z" />
      <path d="M60 18v24M100 40 80 53M100 80 80 75M60 102V86M20 80l20-5M20 40l20 13" />
    </svg>
  );
}

function GlyphPhysics() {
  return (
    <svg width="112" height="112" viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M8 86c14 0 14-52 28-52s14 52 28 52 14-52 28-52 14 52 20 52" />
      <circle cx="36" cy="34" r="5" />
      <circle cx="92" cy="34" r="5" />
      <path d="M8 102h104" strokeDasharray="3 6" />
    </svg>
  );
}

function GlyphScale() {
  return (
    <svg width="112" height="112" viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <rect x="16" y="16" width="38" height="38" rx="8" />
      <rect x="66" y="16" width="38" height="38" rx="8" />
      <rect x="16" y="66" width="38" height="38" rx="8" />
      <rect x="66" y="66" width="38" height="38" rx="8" strokeDasharray="4 6" />
      <path d="M85 78v14M78 85h14" />
    </svg>
  );
}

const CARDS = [
  {
    n: '02.',
    title: 'You own the code',
    body: 'One file lands in your repo. No wrapper package to version, no theme to fight, nothing to upgrade later.',
    glyph: GlyphOwn,
  },
  {
    n: '03.',
    title: 'Physics, not easing hacks',
    body: 'Springs, inertia and interruptible transitions - motion that responds to the gesture instead of replaying a timeline.',
    glyph: GlyphPhysics,
  },
  {
    n: '04.',
    title: 'Built to be edited',
    body: 'Readable source, semantic markup, tokens instead of magic numbers. Change a value and it keeps working.',
    glyph: GlyphScale,
  },
];

export function WhyRewamp() {
  return (
    <section
      id="why"
      className="mx-auto w-full max-w-[1680px] px-4 pt-28 sm:px-8 md:pt-36 xl:px-16"
    >
      {/* Split header */}
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-[18ch]">
          <span className="g-eyebrow">Why RewampUI?</span>
          <h2 className="mt-4 text-[clamp(1.8rem,3.4vw,2.9rem)] text-[var(--g-ink)]">
            Made for interfaces that move
          </h2>
        </div>
        <p className="max-w-[46ch] text-[15px] text-[var(--g-ink-2)] md:pb-2">
          {COMPONENT_COUNT} components built the way you would build them yourself, if the sprint
          had room for it - real physics, real keyboard paths, and source you can read.
        </p>
      </div>

      {/* Four-up */}
      <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* 01 - filled, with a live component inside */}
        <article className="flex flex-col overflow-hidden rounded-[18px] border border-[var(--g-line)] bg-white">
          <div className="prompt-embed preserve-bg h-[190px] border-b border-[var(--g-line)] bg-[var(--g-bg-2)]">
            <Suspense fallback={<div className="h-full w-full bg-[var(--g-bg-3)]" />}>
              <DitherStatusShowcase />
            </Suspense>
          </div>
          <div className="p-5">
            <h3 className="text-[15px] font-bold tracking-[-0.02em] text-[var(--g-ink)]">
              Interactive by default
            </h3>
            <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--g-ink-2)]">
              Every tile on this page is the running component, not a screenshot. That is the whole
              library.
            </p>
          </div>
        </article>

        {/* 02-04 - numbered with line art */}
        {CARDS.map((card) => {
          const Glyph = card.glyph;
          return (
            <article
              key={card.n}
              className="group relative flex flex-col overflow-hidden rounded-[18px] border border-[var(--g-line)] bg-[var(--g-bg-2)] p-5 transition-colors hover:border-[var(--g-ac-300)]"
            >
              <span className="text-[22px] font-bold tracking-[-0.03em] text-[var(--g-ink-4)]">
                {card.n}
              </span>

              <div className="relative my-5 flex h-[112px] items-center justify-center text-[var(--g-ink-4)] transition-colors group-hover:text-[var(--g-ac-400)]">
                <Glyph />
              </div>

              <h3 className="mt-auto text-[15px] font-bold tracking-[-0.02em] text-[var(--g-ink)]">
                {card.title}
              </h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--g-ink-2)]">{card.body}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default WhyRewamp;

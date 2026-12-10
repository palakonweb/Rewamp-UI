import React, { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { Bot, MousePointerClick, Search as SearchIcon, ToggleLeft } from 'lucide-react';

import { COMPONENT_COUNT } from './galleryData';
import { PillNav } from './PillNav';

/* The one demo that runs inside the browser mock at the bottom of the
   fold. Lazy so the hero's first paint is type and CSS only. */
const CommandSearchShowcase = lazy(() => import('../../ui/CommandSearchShowcase'));

/* Four-point sparkle. Drawn inline rather than taken from an icon set
   so the star's waist matches the badge's optical weight. */
function Sparkle({ size = 26 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 0c.5 6.1 5.9 11.5 12 12-6.1.5-11.5 5.9-12 12-.5-6.1-5.9-11.5-12-12C6.1 11.5 11.5 6.1 12 0Z" />
    </svg>
  );
}

/* A floating app icon. The reference floats third-party app marks
   here; these are the library's own categories instead - same iOS
   home-screen treatment, no borrowed branding. Tone classes live in
   gallery.css (.g-appicon-*). */
function FloatCard({ icon, className, rotate, tone }) {
  /* Assigned to a capitalised local rather than destructured as one:
     the repo's eslint config ignores unused *variables* matching ^[A-Z]
     but not parameters, and JSX element references are not tracked
     without eslint-plugin-react. */
  const Icon = icon;
  return (
    <div
      aria-hidden
      className={`g-appicon ${tone} pointer-events-none absolute hidden h-[72px] w-[72px] items-center justify-center md:flex ${className}`}
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      <Icon size={34} strokeWidth={2} />
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   Hero - badge, two-line statement with one word in a speech bubble,
   sub-copy, one dark action, floating glyph cards, and a browser mock
   rising from the bottom edge with a real component inside it.

   The whole fold sits on a faint vertical rule grid that fades out
   before it reaches the content, so the type never fights it.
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

      {/* Floating glyph cards */}
      <div aria-hidden className="relative mx-auto w-full max-w-[1240px]">
        <FloatCard icon={MousePointerClick} tone="g-appicon-pink" rotate={-12} className="left-2 -top-6 lg:left-8" />
        <FloatCard icon={ToggleLeft} tone="g-appicon-green" rotate={9} className="right-2 -top-10 lg:right-10" />
        <FloatCard icon={SearchIcon} tone="g-appicon-blue" rotate={7} className="left-10 top-24 hidden xl:flex" />
        <FloatCard icon={Bot} tone="g-appicon-purple" rotate={-8} className="right-12 top-20 hidden xl:flex" />
      </div>

      {/* Browser mock, clipped by the header's bottom edge */}
      <div className="relative mx-auto mt-14 w-full max-w-[1040px] px-4 sm:px-8 md:mt-20">
        <div className="overflow-hidden rounded-t-[18px] border border-black/[0.06] border-b-0 bg-white shadow-[0_-10px_60px_-20px_rgba(0,0,0,0.3)]">
          {/* Chrome */}
          <div className="flex h-11 items-center gap-3 border-b border-black/[0.06] px-4">
            <div className="flex gap-1.5">
              <span className="h-3 w-3 rounded-full bg-[#dcdcdc]" />
              <span className="h-3 w-3 rounded-full bg-[#e6e6e6]" />
              <span className="h-3 w-3 rounded-full bg-[#efefef]" />
            </div>
            <div className="mx-auto flex h-7 w-full max-w-[340px] items-center justify-center rounded-md bg-[var(--g-bg-2)] text-[12px] font-medium text-[var(--g-ink-3)]">
              rewampui.dev/components/command-search
            </div>
            <div className="w-12" />
          </div>

          {/* A real component, running */}
          <div className="prompt-embed preserve-bg h-[230px] overflow-hidden md:h-[280px]">
            <Suspense fallback={<div className="h-full w-full bg-[var(--g-bg-2)]" />}>
              <CommandSearchShowcase />
            </Suspense>
          </div>
        </div>
      </div>
    </header>
  );
}

export default GalleryHero;

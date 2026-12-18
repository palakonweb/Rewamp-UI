import React, { useRef } from 'react';

import ReadingProgressPill from './ReadingProgressPill';

/* ═══════════════════════════════════════════════════════════════════
   Reading Progress Pill - a long read, and the pill reading it.

   The pill measures the window by default, which is what a real page
   wants and what a preview cannot have: a card on a grid does not
   scroll the document. So the demo hands it its own scrolling
   column, which is the same prop a docs site would use for a pane.

   The copy is a thousand meows, built here rather than typed out.
   Filler that is obviously filler is doing its job: nobody skims
   this looking for the sentence that explains the component, and
   the length is the point - the ring needs something to fill over.
   ═══════════════════════════════════════════════════════════════════ */

const MEOWS = 1000;
const SECTIONS = ['Meow', 'Meow meow', 'Meow meow meow', 'Meow, again', 'Meow, finally'];
const PER_SECTION = Math.ceil(MEOWS / SECTIONS.length);

/** One section's share of the thousand, as a paragraph of words. */
const body = (i) => {
  const from = i * PER_SECTION;
  const count = Math.max(0, Math.min(PER_SECTION, MEOWS - from));
  return Array.from({ length: count }, () => 'meow').join(' ');
};

export default function ReadingProgressPillShowcase() {
  const scroller = useRef(null);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#f4f1ec]">
      {/* The article, scrolling on its own. */}
      <div ref={scroller} className="h-full overflow-y-auto px-7 pb-28 pt-8 sm:px-12">
        <div className="mx-auto max-w-[46ch]">
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-neutral-900">
            A thousand meows
          </h1>
          <p className="mt-2 text-[13px] text-neutral-500">
            Scroll: the ring fills, and the label follows whichever section has
            passed the reading line.
          </p>

          {SECTIONS.map((heading, i) => (
            <section key={heading} className="mt-8">
              <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-neutral-900">
                {heading}
              </h2>
              <p className="mt-2 text-[14px] leading-[1.75] text-neutral-600">
                {body(i)}
              </p>
            </section>
          ))}
        </div>
      </div>

      {/* The fade the pill rests on, and the pill. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#f4f1ec] via-[#f4f1ec]/70 to-transparent"
      />
      <div className="absolute inset-x-0 bottom-5 flex justify-center px-6">
        <ReadingProgressPill scrollRef={scroller} fallbackLabel="A thousand meows" />
      </div>
    </div>
  );
}

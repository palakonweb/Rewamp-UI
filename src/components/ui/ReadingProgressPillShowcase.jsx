import { useEffect, useRef, useState } from 'react';

import ReadingProgressPill from './ReadingProgressPill';
import { getSiteTheme, SITE_THEME_EVENT } from '../../lib/siteTheme';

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
  const [theme, setTheme] = useState(getSiteTheme);

  useEffect(() => {
    const sync = () => setTheme(getSiteTheme());
    window.addEventListener(SITE_THEME_EVENT, sync);
    return () => window.removeEventListener(SITE_THEME_EVENT, sync);
  }, []);

  return (
    /* The demo is the pane, so it takes the whole stage rather than
       sitting in the middle of it: full bleed, the stage's own radius,
       and the measure widened to match the room that gives it. */
    <div className="relative w-full h-full overflow-hidden rounded-[20px] sm:rounded-[24px]">
      {/* The article, scrolling on its own. */}
      <div ref={scroller} className="h-full overflow-y-auto px-6 pb-28 pt-8 sm:px-10 lg:px-14">
        <div className="mx-auto max-w-[64ch]">
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-neutral-900 dark:text-neutral-100">
            A thousand meows
          </h1>
          <p className="mt-2 text-[13px] text-neutral-500 dark:text-neutral-400">
            Scroll: the ring fills, and the label follows whichever section has
            passed the reading line.
          </p>

          {SECTIONS.map((heading, i) => (
            <section key={heading} className="mt-8">
              <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-neutral-900 dark:text-neutral-100">
                {heading}
              </h2>
              <p className="mt-2 text-[14px] leading-[1.75] text-neutral-600 dark:text-neutral-400">
                {body(i)}
              </p>
            </section>
          ))}
        </div>
      </div>

      {/* The fade the pill rests on, and the pill. */}
      {/* The fade the pill rests on, so the article does not run into it
          on its way past. It is the stage's own colour, not a paper tint:
          the sheet this demo used to sit on is gone, and a fade to any
          other colour would put that sheet back one band at a time. */}
      {/* It has to be the stage's own colour or it is not a fade, it is
          a pale band across the foot of the card: the stage is #EAEAEA
          light and #181818 dark (RewampShowcase), and this used to fade
          to white over the light one. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#EAEAEA] via-[#EAEAEA]/70 to-transparent dark:from-[#181818] dark:via-[#181818]/70"
      />

      <div className="absolute inset-x-0 bottom-5 flex justify-center px-6">
        <ReadingProgressPill scrollRef={scroller} fallbackLabel="A thousand meows" theme={theme} />
      </div>
    </div>
  );
}

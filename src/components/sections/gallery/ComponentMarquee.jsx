import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';

import { CATEGORY_INDEX, COMPONENT_COUNT } from './galleryData';

/* ═══════════════════════════════════════════════════════════════════
   The wall of names - two rows drifting in opposite directions.

   This sits where the reference puts its testimonial marquee. There
   are no testimonials to put here: inventing quotes and attributing
   them to people who never said them is not a design decision, it is
   a fabrication. The same band carries something real instead - every
   component in the library, by name, each one a link.

   The track is rendered twice in a row so the loop is seamless; the
   duplicate is hidden from assistive tech.
   ═══════════════════════════════════════════════════════════════════ */

function Chip({ item }) {
  return (
    <Link
      to={`/components/${item.slug}`}
      className="flex shrink-0 items-center gap-2.5 rounded-full border border-[var(--g-line)] bg-white py-2.5 pl-4 pr-5 transition-colors hover:border-[var(--g-ac-300)] hover:bg-[var(--g-ac-50)]"
    >
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--g-ink-4)]" />
      <span className="whitespace-nowrap text-[14px] font-bold tracking-[-0.015em] text-[var(--g-ink)]">
        {item.title}
      </span>
      <span className="whitespace-nowrap text-[12.5px] text-[var(--g-ink-3)]">{item.category}</span>
    </Link>
  );
}

function Row({ items, reverse }) {
  return (
    <div className="g-marquee">
      <div className={`g-marquee-track ${reverse ? 'g-marquee-track-reverse' : ''}`}>
        {items.map((item) => (
          <Chip key={item.slug} item={item} />
        ))}
        {/* Seamless loop: a second copy, hidden from screen readers. */}
        <div aria-hidden className="flex gap-3">
          {items.map((item) => (
            <Chip key={`dup-${item.slug}`} item={item} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function ComponentMarquee() {
  const [top, bottom] = useMemo(() => {
    const all = CATEGORY_INDEX.flatMap((cat) =>
      cat.items.map((item) => ({ slug: item.slug, title: item.title, category: cat.label }))
    );
    const half = Math.ceil(all.length / 2);
    return [all.slice(0, half), all.slice(half)];
  }, []);

  return (
    <section className="w-full pt-28 md:pt-36">
      <div className="mx-auto flex w-full max-w-[1680px] flex-col items-center px-4 text-center sm:px-8 xl:px-16">
        <span className="g-eyebrow">The whole shelf</span>
        <h2 className="mt-5 max-w-[20ch] text-[clamp(1.8rem,3.6vw,3rem)] text-[var(--g-ink)]">
          {COMPONENT_COUNT} components, and the list keeps growing
        </h2>
        <p className="mt-4 max-w-[52ch] text-[15px] text-[var(--g-ink-2)]">
          Every one of them is on this page somewhere. Pick a name and you land on its source.
        </p>
      </div>

      <div className="mt-12 flex flex-col gap-3">
        <Row items={top} />
        <Row items={bottom} reverse />
      </div>
    </section>
  );
}

export default ComponentMarquee;

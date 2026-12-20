import React from 'react';

/* ═══════════════════════════════════════════════════════════════════
   TestimonialWall - two rows, running slowly sideways.

   Built to the supplied reference: soft grey cards, each one an
   avatar, a name, a handle and the quote, with the X mark in the
   corner. They travel horizontally, the top row one way and the
   bottom row the other, at speeds that do not divide into each
   other - so the wall never reads as one sheet sliding past.

   The dither is what makes it this page's: every avatar is reduced
   to the valley's sixteen inks on a three-pixel grid (they are
   built that way in public/images/testimonials/avatars), each card
   carries the same halftone wash the bento cards do, and the
   rows do not fade out at the ends so much as break up - the mask
   steps in five flat stops instead of sliding.

   Each row holds its set twice and travels exactly half its own
   width, so the loop closes on itself with nothing to reset. The
   second copy is hidden from assistive technology, and the whole
   wall stops under the pointer so a card can be read or opened.
   ═══════════════════════════════════════════════════════════════════ */

export interface WallItem {
  quote: string;
  name: string;
  handle?: string;
  href?: string;
  avatar?: string;
}

export interface TestimonialWallProps {
  items: WallItem[];
  /** Rows. */
  rows?: number;
  /** Seconds for one full pass of the first row. */
  duration?: number;
}

function XMark() {
  return (
    <svg className="g-wall-x" viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
      <path
        fill="currentColor"
        d="M18.9 2.2h3.4l-7.5 8.6 8.8 11.6h-6.9l-5.4-7-6.2 7H1.7l8-9.1L1.3 2.2h7l4.9 6.4 5.7-6.4Zm-1.2 18.2h1.9L6.4 4.1H4.4l13.3 16.3Z"
      />
    </svg>
  );
}

function Card({ item, cloned }: { item: WallItem; cloned?: boolean }) {
  const body = (
    <>
      <span className="g-wall-who">
        {item.avatar ? (
          <img className="g-wall-face" src={item.avatar} alt="" width="96" height="96" loading="lazy" />
        ) : (
          <span className="g-wall-face g-wall-face--blank" aria-hidden="true">
            {item.name.slice(0, 1)}
          </span>
        )}
        <span className="g-wall-id">
          <b>{item.name}</b>
          <i>{item.handle}</i>
        </span>
        <XMark />
      </span>
      <p className="g-wall-quote">{item.quote}</p>
    </>
  );

  /* The clone is scenery: no link, no label, so each post is reached
     and announced exactly once. */
  if (cloned) {
    return (
      <div className="g-wall-card" aria-hidden="true">
        {body}
      </div>
    );
  }

  return (
    <a className="g-wall-card" href={item.href} target="_blank" rel="noopener noreferrer">
      {body}
    </a>
  );
}

export function TestimonialWall({ items, rows = 2, duration = 64 }: TestimonialWallProps) {
  if (!items.length) return null;

  /* Every row carries the whole set, each starting a card or two
     further along, so the two rows never show the same post side by
     side and each has enough cards to fill a wide screen twice. */
  const lanes: WallItem[][] = Array.from({ length: rows }, (_, i) => [
    ...items.slice((i * 2) % items.length),
    ...items.slice(0, (i * 2) % items.length),
  ]);

  return (
    <div className="g-wall">
      {lanes.map((lane, i) => {
        if (!lane.length) return null;
        const cards = lane;
        return (
          <div
            key={i}
            className="g-wall-lane"
            data-lane={i}
            style={{
              ['--g-wall-time' as string]: `${duration + i * 13}s`,
              ['--g-wall-delay' as string]: `${i * -9}s`,
            }}
          >
            <div className="g-wall-run">
              {cards.map((item) => (
                <Card key={item.handle ?? item.name} item={item} />
              ))}
              {cards.map((item) => (
                <Card key={`clone-${item.handle ?? item.name}`} item={item} cloned />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default TestimonialWall;

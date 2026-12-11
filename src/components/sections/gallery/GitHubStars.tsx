import React, { useEffect, useRef, useState } from 'react';

import { REPO_URL } from './galleryData';

/* ═══════════════════════════════════════════════════════════════════
   GitHubStars - the star count, as a pill in the nav.

   Built to the supplied recording: a pill carrying the GitHub mark
   and the repository's star count, where the mark turns into a star
   on hover and back again on leave. The recording's star is a smooth
   gold glyph; this one is drawn on a sixteen-pixel grid and arrives
   the way everything else on this page arrives - dithered, column by
   column, under a stepped mask - so the gesture belongs to the page
   rather than to the screen recording it came from.

   The count is live where GitHub answers and static where it does
   not: the number below is what the repository had when this was
   written, it renders immediately, and a background request replaces
   it if one succeeds. No key, one public endpoint, and a failure is
   silent - a nav button is not worth an error state.

   Tabular numerals, so the pill does not change width as the count
   ticks over and the row beside it never reflows.
   ═══════════════════════════════════════════════════════════════════ */

/** What the repository had when this shipped; the floor, never the truth. */
const KNOWN_STARS = 208;

const API = 'https://api.github.com/repos/palakonweb/Rewamp-UI';

/* A star on a 16x16 grid, drawn as whole pixels - the same unit the
   dither works in, so the two read as one idea. */
const STAR_PIXELS: [number, number, number][] = [
  [7, 1, 2],
  [6, 2, 4],
  [6, 3, 4],
  [5, 4, 6],
  [5, 5, 6],
  [0, 6, 16],
  [1, 7, 14],
  [2, 8, 12],
  [2, 9, 12],
  [3, 10, 10],
  [2, 11, 4],
  [10, 11, 4],
  [1, 12, 4],
  [11, 12, 4],
  [1, 13, 3],
  [12, 13, 3],
];

function PixelStar({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" width="17" height="17" aria-hidden="true">
      <g fill="currentColor" shapeRendering="crispEdges">
        {STAR_PIXELS.map(([x, y, w]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width={w} height="1" />
        ))}
      </g>
    </svg>
  );
}

function GitHubMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <path
        fill="currentColor"
        d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"
      />
    </svg>
  );
}

function format(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k` : String(n);
}

export function GitHubStars({ className = '' }: { className?: string }) {
  const [stars, setStars] = useState(KNOWN_STARS);
  const asked = useRef(false);

  useEffect(() => {
    if (asked.current) return;
    asked.current = true;

    const stop = new AbortController();
    fetch(API, { signal: stop.signal, headers: { Accept: 'application/vnd.github+json' } })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const live = data?.stargazers_count;
        /* Never count down: a rate-limited or malformed answer should
           not make the repository look smaller than it is. */
        if (typeof live === 'number' && live >= KNOWN_STARS) setStars(live);
      })
      .catch(() => {});

    return () => stop.abort();
  }, []);

  return (
    <a
      href={REPO_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`g-stars g-spark ${className}`.trim()}
      aria-label={`Star RewampUI on GitHub. ${stars} stars`}
    >
      <span className="g-stars-mark">
        <GitHubMark className="g-stars-gh" />
        <PixelStar className="g-stars-star" />
      </span>
      <span className="g-stars-count">{format(stars)}</span>
    </a>
  );
}

export default GitHubStars;

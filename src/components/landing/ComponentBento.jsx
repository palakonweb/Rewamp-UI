import React, { lazy, Suspense, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Maximize2 } from 'lucide-react';

import { BENTO, COMPONENT_COUNT } from './galleryData';
import { Reveal } from './galleryBits';
import { ClipVideo } from '../clips/ClipVideo';
import { bentoClip } from '../clips/clips';

/* ═══════════════════════════════════════════════════════════════════
   The bento - six components, recorded, and one way through.

   Each card plays a clip of its component being used - pointer and
   all - rather than mounting it live (see src/components/clips). The
   live versions meant three.js, a fluid shader and four animation
   loops on the landing page before anyone had asked for them, and a
   demo that wants a hover or a click shows nothing to a visitor who
   only scrolls. The clip shows the interaction; the component's page
   is one click away for anyone who wants to try it.

   Built to the supplied reference: a uniform three-column grid, not
   a bento of mismatched cells. Each card is an inset preview with a
   label row beneath it inside the same bordered box - name on the
   left with a New badge where the registry says so, and an open
   control on the right.

   Equal cells on purpose. The varied-cell version that was here
   before made the component in the big tile look more important
   than the one in the small tile, which is a claim about the library
   that is not true. Six equal frames say the opposite.

   This band replaced two: a filtered masonry wall and a bento under
   it were two grids making the same argument, and the wall's filter
   rail was a catalogue growing inside a landing page. /components is
   the catalogue; this is the invitation.
   ═══════════════════════════════════════════════════════════════════ */

const LAZY = BENTO.reduce((acc, item) => {
  acc[item.slug] = lazy(item.load);
  return acc;
}, {});

/* ── Demos that do not fit ────────────────────────────────────────
   Only for the live fallback, when a pick has no clip yet; the
   recorder applies the same scale when it films (BENTO_FIT in
   scripts/record-clips.mjs).

   The preview stretches its demo to the frame, which is right for
   anything that fills a surface and wrong for a demo drawn at a
   fixed pixel size. Liquid Todo is the latter: three 54px rows with
   16px type is about 210px tall before the showcase's own padding,
   and the frame is 174px at the narrowest the three-column grid
   gets - so the list ran past the recess and was cut off by it.

   The card lays the demo out in a box this much larger than the
   frame and scales the whole thing back down, so the demo keeps the
   proportions it was designed with and still covers the recess. A
   component only belongs here if its own layout cannot shrink -
   anything that can be made to fit should be made to fit instead. */
const FIT = {
  'liquid-todo': 0.78,
};

function Card({ item }) {
  const ref = useRef(null);
  /* Mount a little before the card arrives, so the first frame of the
     component's animation is not what slides into view. */
  const inView = useInView(ref, { once: true, margin: '400px 0px' });
  const Demo = LAZY[item.slug];
  const fit = FIT[item.slug];
  const [clipFailed, setClipFailed] = useState(false);
  const clip = clipFailed ? null : bentoClip(item.slug);

  return (
    <article ref={ref} className="g-cb-card">
      {clip ? (
        /* A recording has nothing to drag or press, so the whole
           preview is a way through. Out of the tab order: the name
           below is the one stop for keyboard and screen readers. */
        <Link
          to={`/components/${item.slug}`}
          className="g-cb-view g-cb-view--clip"
          tabIndex={-1}
          aria-hidden="true"
        >
          <ClipVideo
            src={clip.src}
            poster={clip.poster}
            className="g-cb-clip"
            onFail={() => setClipFailed(true)}
          />
        </Link>
      ) : (
        /* preserve-bg: these showcases bring their own surface, and for
           a background component that surface IS the component.
           prompt-embed hides the showcase's own copy-the-prompt
           footer, which belongs on the docs page, not here. */
        <div
          className="g-cb-view prompt-embed preserve-bg"
          data-fit={fit ? '' : undefined}
          style={fit ? { '--cb-fit': fit } : undefined}
        >
          <Suspense fallback={null}>{inView ? <Demo /> : null}</Suspense>
        </div>
      )}

      {/* The label block, built like the writing cards on the
          portfolio: name, one line under it, and a row of small pills
          at the foot. The expand sits on the name's row so the card
          keeps a visible way through without a second stop in the tab
          order. */}
      <div className="g-cb-body">
        <div className="g-cb-head">
          {/* The name is the link - the one keyboard stop per card. The
              card itself is not a link, so where a component still runs
              live above, drags and clicks reach it. */}
          <Link to={`/components/${item.slug}`} className="g-cb-name">
            {item.title}
          </Link>

          {/* The reference puts two controls here, an expand and a
              "...". Only the expand has anywhere to go on this site, so
              it is the only one here - a menu that opens nothing is
              worse than one fewer button. */}
          <Link
            to={`/components/${item.slug}`}
            className="g-cb-open"
            aria-label={`Open ${item.title}`}
            tabIndex={-1}
          >
            <Maximize2 size={15} strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>

        {/* Name only. The description and the category tag used to sit here;
            the tile now carries the live component and its name, nothing else. */}
      </div>

    </article>
  );
}

export function ComponentBento() {
  return (
    <section
      id="gallery"
      className="g-band mx-auto w-full max-w-[1240px] px-4 sm:px-8"
    >
      <Reveal>
        <div className="g-bn-head">
          <div>
            <p className="g-eyebrow">The components</p>
            <h2 className="g-bn-title">Built to be explored.</h2>
          </div>
          <p className="g-bn-lede">
            Every one is running live, not a screenshot. Try it, then copy it.
          </p>
        </div>
      </Reveal>

      <Reveal delay={80}>
        <div className="g-cb-grid">
          {BENTO.map((item) => (
            <Card key={item.slug} item={item} />
          ))}
        </div>
      </Reveal>

      <Reveal delay={140}>
        <div className="g-cb-act">
          <Link to="/components" className="g-btn-3d g-spark">
            Browse more
          </Link>
          <p className="g-meta">All {COMPONENT_COUNT} components, in one place.</p>
        </div>
      </Reveal>
    </section>
  );
}

export default ComponentBento;

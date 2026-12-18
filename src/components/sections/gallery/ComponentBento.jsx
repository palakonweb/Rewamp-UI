import React, { lazy, Suspense, useRef } from 'react';
import { useInView } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Maximize2 } from 'lucide-react';

import { BENTO, COMPONENT_COUNT } from './galleryData';
import { Reveal } from './galleryBits';

/* ═══════════════════════════════════════════════════════════════════
   The bento - six components, running, and one way through.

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

function Card({ item }) {
  const ref = useRef(null);
  /* Mount a little before the card arrives, so the first frame of the
     component's animation is not what slides into view. */
  const inView = useInView(ref, { once: true, margin: '400px 0px' });
  const Demo = LAZY[item.slug];

  return (
    <article ref={ref} className="g-cb-card">
      {/* preserve-bg: these showcases bring their own surface, and for
          a background component that surface IS the component.
          prompt-embed hides the showcase's own copy-the-prompt
          footer, which belongs on the docs page, not here. */}
      <div className="g-cb-view prompt-embed preserve-bg">
        <Suspense fallback={null}>{inView ? <Demo /> : null}</Suspense>
      </div>

      {/* The label block, built like the writing cards on the
          portfolio: name, one line under it, and a row of small pills
          at the foot. The expand sits on the name's row so the card
          keeps a visible way through without a second stop in the tab
          order. */}
      <div className="g-cb-body">
        <div className="g-cb-head">
          {/* The name is the link. The card is not, so drags and clicks
              reach the live component above. */}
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

        {item.description ? (
          <p className="g-cb-desc">{item.description}</p>
        ) : null}

        <ul className="g-cb-tags">
          <li className="g-cb-tag">{item.categoryName}</li>
          {item.isNew ? <li className="g-cb-tag g-cb-tag-new">New</li> : null}
        </ul>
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

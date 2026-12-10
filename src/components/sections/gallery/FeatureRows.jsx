import React, { lazy, Suspense, useRef } from 'react';
import { useInView } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';

/* ═══════════════════════════════════════════════════════════════════
   Feature rows - three big panels, text and demo alternating sides.

   The visual half is never a mockup: it is the component the row is
   arguing for, mounted when the row nears the viewport.
   ═══════════════════════════════════════════════════════════════════ */

const ROWS = [
  {
    title: 'Motion with weight',
    body:
      'Springs and inertia rather than fixed-duration easing, so a gesture can be interrupted, reversed or thrown and the component keeps up.',
    bullets: [
      'Spring physics, not keyframe timelines',
      'Interruptible mid-flight, every time',
      'Canvas and WebGL where the DOM would stutter',
    ],
    slug: 'fluid-morph-orb',
    load: () => import('../../ui/FluidMorphOrbShowcase'),
    stage: 'h-[300px] md:h-[380px]',
  },
  {
    title: 'Interfaces, not widgets',
    body:
      'Each one ships the states a real screen needs - hover, focus, pressed, empty, loading - plus the keyboard path that usually gets skipped.',
    bullets: [
      'Full keyboard and focus handling',
      'Hover gated to devices that have it',
      'A reduced-motion path that still reads',
    ],
    slug: 'notification-bell-stack',
    load: () => import('../../ui/NotificationBellStackShowcase'),
    stage: 'h-[300px] md:h-[380px]',
  },
  {
    title: 'Yours after one copy',
    body:
      'Take the source from the browser or pull it with the CLI. It becomes a file in your repo with no dependency pointing back here.',
    bullets: [
      'One file per component, no package',
      'Adds nothing to your runtime deps',
      'MIT - ship it, change it, sell it',
    ],
    slug: 'copy-code-button',
    load: () => import('../../ui/CopyCodeButtonShowcase'),
    stage: 'h-[300px] md:h-[380px]',
  },
];

const LAZY = ROWS.reduce((acc, row) => {
  acc[row.slug] = lazy(row.load);
  return acc;
}, {});

function Row({ row, flip }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '300px 0px' });
  const Showcase = LAZY[row.slug];

  return (
    <article
      ref={ref}
      className="grid grid-cols-1 items-center gap-6 overflow-hidden rounded-[22px] border border-[var(--g-line)] bg-white p-5 md:grid-cols-2 md:gap-10 md:p-6"
    >
      {/* Copy */}
      <div className={`px-2 py-4 md:px-6 md:py-8 ${flip ? 'md:order-2' : ''}`}>
        <h3 className="max-w-[20ch] text-[clamp(1.3rem,2.2vw,1.85rem)] text-[var(--g-ink)]">
          {row.title}
        </h3>
        <p className="mt-4 max-w-[46ch] text-[14.5px] leading-relaxed text-[var(--g-ink-2)]">
          {row.body}
        </p>

        <ul className="mt-6 flex flex-col gap-3">
          {row.bullets.map((bullet) => (
            <li key={bullet} className="flex items-start gap-2.5 text-[14px] text-[var(--g-ink)]">
              <span className="mt-[3px] flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-[var(--g-ac-200)] text-[var(--g-ac-900)]">
                <Check size={11} strokeWidth={3} />
              </span>
              {bullet}
            </li>
          ))}
        </ul>

        <Link to={`/components/${row.slug}`} className="g-btn g-btn-sm mt-8">
          See the code
        </Link>
      </div>

      {/* Live demo */}
      <div
        className={`prompt-embed preserve-bg overflow-hidden rounded-[16px] bg-[var(--g-bg-2)] ${row.stage} ${
          flip ? 'md:order-1' : ''
        }`}
      >
        <Suspense fallback={<div className="h-full w-full bg-[var(--g-bg-3)]" />}>
          {inView ? <Showcase /> : <div className="h-full w-full bg-[var(--g-bg-3)]" />}
        </Suspense>
      </div>
    </article>
  );
}

export function FeatureRows() {
  return (
    <section
      id="features"
      className="mx-auto w-full max-w-[1680px] px-4 pt-28 sm:px-8 md:pt-36 xl:px-16"
    >
      <div className="flex flex-col items-center text-center">
        <span className="g-eyebrow">What you get</span>
        <h2 className="mt-5 max-w-[20ch] text-[clamp(1.8rem,3.6vw,3rem)] text-[var(--g-ink)]">
          Everything your interface needs to feel finished
        </h2>
        <p className="mt-4 max-w-[56ch] text-[15px] text-[var(--g-ink-2)]">
          Not a design system to adopt. A shelf of finished interactions you take one at a time,
          and the source that makes each one work.
        </p>
      </div>

      <div className="mt-12 flex flex-col gap-4 md:gap-5">
        {ROWS.map((row, i) => (
          <Row key={row.slug} row={row} flip={i % 2 === 1} />
        ))}
      </div>
    </section>
  );
}

export default FeatureRows;

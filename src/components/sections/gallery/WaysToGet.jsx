import React from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';

import { COMPONENT_COUNT, REPO_URL, SPONSOR_URL } from './galleryData';

/* ═══════════════════════════════════════════════════════════════════
   Ways to get it - the reference's pricing band, told truthfully.

   RewampUI is MIT and free, so inventing paid tiers here would be a
   lie in the shape of a pricing table. The three columns are the three
   real ways to take the code; the middle one is highlighted because it
   is the one most people want. The only thing that costs money is
   sponsoring, and that buys the project time, not features.
   ═══════════════════════════════════════════════════════════════════ */

const PLANS = [
  {
    name: 'Copy & paste',
    price: 'Free',
    unit: 'forever',
    blurb: 'Open a component, read the source, take it.',
    points: [
      'Full source on every component page',
      'Copy button on each code block',
      'The prompt that generated it, too',
      'No account, no sign-in',
    ],
    cta: { label: 'Browse components', to: '/components' },
  },
  {
    name: 'CLI',
    price: 'Free',
    unit: 'forever',
    blurb: 'Pull components straight into your repo.',
    points: [
      'npx rewampui add <component>',
      'pnpm, bun and yarn runners too',
      '--all for the whole library',
      `${COMPONENT_COUNT} components, one file each`,
    ],
    cta: { label: 'Read the docs', to: '/components/documentation' },
    featured: true,
  },
  {
    name: 'Sponsor',
    price: 'Your call',
    unit: 'per month',
    blurb: 'Keep the component count climbing.',
    points: [
      'Your mark on this page',
      'Priority on component requests',
      'Supports a one-person project',
      'Cancel whenever you like',
    ],
    cta: { label: 'Become a sponsor', href: SPONSOR_URL },
  },
];

function PlanCta({ cta, featured }) {
  const cls = featured
    ? 'flex h-11 w-full items-center justify-center rounded-full bg-[#0b0b0b] text-[14px] font-bold text-white transition-colors hover:bg-[#262626]'
    : 'flex h-11 w-full items-center justify-center rounded-full border border-[var(--g-line-2)] text-[14px] font-bold text-[var(--g-ink)] transition-colors hover:border-[var(--g-ink)]';

  return cta.to ? (
    <Link to={cta.to} className={cls}>
      {cta.label}
    </Link>
  ) : (
    <a href={cta.href} target="_blank" rel="noopener noreferrer" className={cls}>
      {cta.label}
    </a>
  );
}

export function WaysToGet() {
  return (
    <section
      id="get-it"
      className="mx-auto w-full max-w-[1680px] px-4 pt-28 sm:px-8 md:pt-36 xl:px-16"
    >
      <div className="flex flex-col items-center text-center">
        <span className="g-eyebrow">How to get it</span>
        <h2 className="mt-5 max-w-[18ch] text-[clamp(1.8rem,3.6vw,3rem)] text-[var(--g-ink)]">
          Three ways in. None of them cost anything.
        </h2>
        <p className="mt-4 max-w-[52ch] text-[15px] text-[var(--g-ink-2)]">
          The library is MIT licensed. The only paid option on this page is the one where you give
          money, not get a feature.
        </p>
      </div>

      <div className="mx-auto mt-12 grid max-w-[1140px] grid-cols-1 gap-4 md:grid-cols-3">
        {PLANS.map((plan) => (
          <article
            key={plan.name}
            className={`flex flex-col rounded-[20px] p-6 md:p-7 ${
              plan.featured
                ? 'bg-[var(--g-ac-100)] ring-1 ring-[var(--g-ac-300)] md:-my-3 md:py-10'
                : 'border border-[var(--g-line)] bg-white'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-[15px] font-bold tracking-[-0.02em] text-[var(--g-ink)]">
                {plan.name}
              </h3>
              {plan.featured ? (
                <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-[var(--g-ac-900)]">
                  Most used
                </span>
              ) : null}
            </div>

            <div className="mt-5 flex items-baseline gap-2">
              <span className="text-[clamp(1.9rem,3vw,2.5rem)] font-bold tracking-[-0.04em] text-[var(--g-ink)]">
                {plan.price}
              </span>
              <span className="text-[13px] text-[var(--g-ink-3)]">{plan.unit}</span>
            </div>

            <p className="mt-2 text-[13.5px] text-[var(--g-ink-2)]">{plan.blurb}</p>

            <div className="mt-6">
              <PlanCta cta={plan.cta} featured={plan.featured} />
            </div>

            <ul className="mt-7 flex flex-col gap-3 border-t border-black/[0.06] pt-6">
              {plan.points.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 text-[13.5px] text-[var(--g-ink-2)]"
                >
                  <span className="mt-[2px] flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-full bg-[var(--g-ac-200)] text-[var(--g-ac-900)]">
                    <Check size={10} strokeWidth={3} />
                  </span>
                  {point}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <p className="mt-8 text-center text-[13px] text-[var(--g-ink-3)]">
        Source lives on{' '}
        <a
          href={REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-[var(--g-ink)] underline decoration-[var(--g-ac-400)] underline-offset-4"
        >
          GitHub
        </a>
        . Fork it, change it, ship it.
      </p>
    </section>
  );
}

export default WaysToGet;

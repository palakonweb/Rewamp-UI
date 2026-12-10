import React from 'react';
import { Link } from 'react-router-dom';

import { USE_CASES } from './galleryData';
import { SectionHead } from './galleryBits';

/* ═══════════════════════════════════════════════════════════════════
   Use cases - four jobs, as big rows with the components that do them.
   ═══════════════════════════════════════════════════════════════════ */
export function UseCaseRows() {
  return (
    <section
      id="use-cases"
      className="mx-auto w-full max-w-[1680px] px-4 py-24 sm:px-8 md:py-32 xl:px-16"
    >
      <SectionHead
        title="Pick the job, not the catalogue."
        sub="Four things people build with RewampUI, and the components that get them there in an afternoon."
      />

      <div className="mt-14 border-t border-[var(--g-line)]">
        {USE_CASES.map((item) => (
          <div
            key={item.n}
            className="grid grid-cols-1 gap-5 border-b border-[var(--g-line)] py-9 md:grid-cols-[60px_minmax(0,1fr)_minmax(0,1fr)] md:gap-10"
          >
            <span className="g-num pt-2 text-[14px]">{item.n}</span>

            <h3 className="max-w-[24ch] text-[clamp(1.25rem,2.1vw,1.75rem)] text-[var(--g-ink)]">
              {item.title}
            </h3>

            <div>
              <p className="max-w-[56ch] text-[15px] text-[var(--g-ink-2)]">{item.copy}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {item.picks.map((pick) => (
                  <Link
                    key={pick.slug}
                    to={`/components/${pick.slug}`}
                    className="inline-flex h-9 items-center rounded-full bg-[var(--g-bg-2)] px-4 text-[13.5px] font-medium text-[var(--g-ink-2)] transition-colors hover:bg-[var(--g-ac-200)] hover:text-[var(--g-ac-900)]"
                  >
                    {pick.title}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default UseCaseRows;

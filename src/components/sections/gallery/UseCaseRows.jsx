import React from 'react';
import { Link } from 'react-router-dom';

import { USE_CASES } from './galleryData';
import { Reveal, SectionHead } from './galleryBits';

/* ═══════════════════════════════════════════════════════════════════
   Use cases - four jobs, as hairline rows.

   Deliberately the page's only block of prose: a number, a line, and
   the three components that do the job. No cards, no icons, no
   screenshots - the wall above has already shown what the library
   looks like, so this band only has to say what it is for.
   ═══════════════════════════════════════════════════════════════════ */
export function UseCaseRows() {
  return (
    <section
      id="use-cases"
      className="mx-auto w-full max-w-[1240px] px-4 pb-24 sm:px-8 md:pb-32"
    >
      <Reveal>
        <SectionHead
          fig="01"
          label="Use cases"
          title="Pick the job, not the catalogue."
          sub="Four things people build with RewampUI, and the components that get them there in an afternoon."
        />
      </Reveal>

      <div className="mt-14">
        {USE_CASES.map((item, i) => (
          <Reveal key={item.n} delay={i * 60} className="g-row">
            <div className="grid grid-cols-1 gap-4 py-8 md:grid-cols-[46px_minmax(0,1fr)_minmax(0,1.1fr)] md:gap-10 md:py-10">
              <span className="g-num pt-1.5 text-[13px]">{item.n}</span>

              <h3 className="max-w-[22ch] text-[clamp(1.1rem,1.7vw,1.4rem)] text-[var(--g-ink)]">
                {item.title}
              </h3>

              <div>
                <p className="max-w-[54ch] text-[14.5px] text-[var(--g-ink-2)]">{item.copy}</p>

                {/* The picks as plain links on one line - a row of
                    pills here would out-shout the wall above. */}
                <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[13.5px]">
                  {item.picks.map((pick, j) => (
                    <React.Fragment key={pick.slug}>
                      {j > 0 ? <span className="text-[var(--g-ink-4)]">·</span> : null}
                      <Link
                        to={`/components/${pick.slug}`}
                        className="font-medium text-[var(--g-ink-3)] underline decoration-transparent underline-offset-[3px] transition-colors hover:text-[var(--g-ink)] hover:decoration-[var(--g-ac-400)]"
                      >
                        {pick.title}
                      </Link>
                    </React.Fragment>
                  ))}
                </p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export default UseCaseRows;

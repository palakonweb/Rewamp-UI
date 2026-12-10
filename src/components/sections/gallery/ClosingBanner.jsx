import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

import { COMPONENT_COUNT } from './galleryData';
import { Reveal } from './galleryBits';

/* ═══════════════════════════════════════════════════════════════════
   Closing - the page's last ask, built to the supplied reference.

   The dark block that used to be here is gone. The reference keeps
   the surface light and gets its emphasis from the type instead: the
   statement is set in a pale grey and only the phrase that matters
   is inked, so the eye lands on it without a colour change, a box or
   a rule.

   Under it, one small pill carrying a mark, a label and a second
   line - a quieter action than a full-width button, and the right
   weight for the end of a page rather than the top of one.
   ═══════════════════════════════════════════════════════════════════ */
export function ClosingBanner() {
  const navigate = useNavigate();

  return (
    <section id="get-started" className="g-end">
      <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-8">
        <Reveal>
          <h2 className="g-end-title">
            {/* Pale, then inked. One sentence, two weights of
                attention. */}
            <span className="g-end-dim">
              Stop rebuilding the same button from scratch and start with
            </span>{' '}
            <span className="g-end-lit">components that already move.</span>
          </h2>
        </Reveal>

        <Reveal delay={80}>
          <div className="g-end-act">
            <button type="button" className="g-pill-cta" onClick={() => navigate('/components')}>
              <span className="g-pill-cta-mark" aria-hidden="true">
                <img src="/logos/logo.svg" alt="" />
              </span>

              <span className="g-pill-cta-text">
                <b>
                  Explore components
                  <ArrowRight size={14} strokeWidth={2.5} aria-hidden="true" />
                </b>
                <i>{COMPONENT_COUNT} components, free and open source</i>
              </span>
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default ClosingBanner;

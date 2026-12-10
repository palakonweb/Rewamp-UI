import React from 'react';
import { Plus } from 'lucide-react';

import { SPONSOR_URL } from './galleryData';
import { Reveal } from './galleryBits';

/* ═══════════════════════════════════════════════════════════════════
   Sponsors - six slots, empty and labelled as empty.

   Built to the supplied reference: everything on the centre line, on
   faint graph paper that fades out before it reaches the band's
   edges. A statement, a paragraph, one quiet line of terms, the empty
   slots in a row, and a single raised button under them.

   No invented logos and no borrowed credibility. To fill a slot, give
   it a `name`, an `href` and optionally a `logo` (a path under
   /public/logos) and the tile renders it instead of the plus.
   ═══════════════════════════════════════════════════════════════════ */

const SLOTS = [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }, { id: 5 }, { id: 6 }];

const OPEN_COUNT = SLOTS.filter((s) => !s.name).length;

function Slot({ slot }) {
  const filled = Boolean(slot.name);

  return (
    <a
      href={filled ? slot.href : SPONSOR_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={filled ? 'g-sp-slot g-sp-slot--filled' : 'g-sp-slot'}
      aria-label={filled ? slot.name : 'Open sponsor slot'}
    >
      {filled ? (
        slot.logo ? (
          <img src={slot.logo} alt={slot.name} className="h-7 w-auto object-contain" />
        ) : (
          <span className="text-[15px] font-bold text-[var(--g-ink)]">{slot.name}</span>
        )
      ) : (
        <Plus size={19} strokeWidth={1.6} aria-hidden="true" />
      )}
    </a>
  );
}

export function SponsorSlots() {
  return (
    <section id="sponsors" className="g-sp">
      {/* The graph paper. Decorative, so it is hidden from the
          accessibility tree and sits under everything on z-index. */}
      <span className="g-sp-paper" aria-hidden="true" />

      <div className="relative mx-auto w-full max-w-[1240px] px-4 sm:px-8">
        <Reveal>
          <p className="g-eyebrow justify-center">Support independent open source</p>
          <h2 className="g-sp-title">Help us build more beautiful things.</h2>
        </Reveal>

        <Reveal delay={60}>
          <p className="g-sp-lede">
            RewampUI is free and independently maintained. Sponsorship funds the next
            components.
          </p>
        </Reveal>

        <Reveal delay={100}>
          <p className="g-sp-terms">
            {OPEN_COUNT} of {SLOTS.length} spots available.
          </p>
        </Reveal>

        <Reveal delay={140}>
          <div className="g-sp-row">
            {SLOTS.map((slot) => (
              <Slot key={slot.id} slot={slot} />
            ))}
          </div>
        </Reveal>

        <Reveal delay={180}>
          <div className="mt-12 flex justify-center">
            <a
              href={SPONSOR_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="g-sp-cta"
            >
              Become a sponsor
            </a>
          </div>
        </Reveal>

      </div>
    </section>
  );
}

export default SponsorSlots;

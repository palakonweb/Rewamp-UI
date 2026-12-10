import React from 'react';
import { Plus } from 'lucide-react';

import { SPONSOR_URL, STACK } from './galleryData';
import { Reveal, SectionHead } from './galleryBits';

/* ═══════════════════════════════════════════════════════════════════
   Sponsors - six slots, empty and labelled as empty.

   No invented logos, no borrowed credibility. To fill a slot, give it
   a `name`, an `href` and optionally a `logo` (a path under
   /public/logos) and the tile renders it.
   ═══════════════════════════════════════════════════════════════════ */

const SLOTS = [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }, { id: 5 }, { id: 6 }];

function Slot({ slot }) {
  const filled = Boolean(slot.name);

  return (
    <a
      href={filled ? slot.href : SPONSOR_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={
        filled
          ? 'flex h-[92px] items-center justify-center rounded-2xl bg-[var(--g-bg-2)] transition-colors hover:bg-[var(--g-ac-100)]'
          : 'flex h-[92px] items-center justify-center rounded-2xl border border-dashed border-[var(--g-line-2)] transition-colors duration-300 hover:border-[var(--g-ac-400)] hover:bg-[var(--g-ac-50)]'
      }
    >
      {filled ? (
        slot.logo ? (
          <img src={slot.logo} alt={slot.name} className="h-7 w-auto object-contain" />
        ) : (
          <span className="text-[15px] font-bold text-[var(--g-ink)]">{slot.name}</span>
        )
      ) : (
        <span className="flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--g-ink-4)]">
          <Plus size={13} />
          Open slot
        </span>
      )}
    </a>
  );
}

export function SponsorSlots() {
  return (
    <section
      id="sponsors"
      className="mx-auto w-full max-w-[1240px] px-4 pb-24 sm:px-8 md:pb-32"
    >
      <Reveal>
        <SectionHead
          fig="02"
          label="Sponsors"
          title="Six slots. All open."
          sub="RewampUI is free, MIT, and maintained by one person. Sponsoring keeps the component count climbing."
          action={
            <a href={SPONSOR_URL} target="_blank" rel="noopener noreferrer" className="g-btn">
              Become a sponsor
            </a>
          }
        />
      </Reveal>

      <Reveal delay={80} className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {SLOTS.map((slot) => (
          <Slot key={slot.id} slot={slot} />
        ))}
      </Reveal>

      {/* The stack, stated as fact rather than as a logo wall. */}
      <Reveal
        delay={140}
        className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-2 border-t border-[var(--g-line)] pt-6"
      >
        <span className="g-label">Built with</span>
        {STACK.map((item) => (
          <span key={item} className="g-meta">
            {item}
          </span>
        ))}
      </Reveal>
    </section>
  );
}

export default SponsorSlots;

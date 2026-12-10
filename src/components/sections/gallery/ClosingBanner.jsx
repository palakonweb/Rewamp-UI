import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

import { COMPONENT_COUNT, REPO_URL } from './galleryData';
import { CopyLine } from './galleryBits';

/* ═══════════════════════════════════════════════════════════════════
   Closing banner - the page's one dark block, echoing the reference's
   black canvas, with the hero's centred composition repeated at the
   bottom of the scroll.
   ═══════════════════════════════════════════════════════════════════ */
export function ClosingBanner() {
  return (
    <section
      id="get-started"
      className="mx-auto w-full max-w-[1680px] px-4 pb-24 sm:px-8 md:pb-32 xl:px-16"
    >
      <div className="relative overflow-hidden rounded-[24px] bg-[var(--g-ink)] px-6 py-24 text-center md:px-16 md:py-32">
        {/* Hairline grid wash: white at low alpha, so it reads as
            texture rather than as a second colour. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)',
            backgroundSize: '56px 56px',
          }}
        />

        <div className="relative mx-auto max-w-[760px]">
          <h2 className="text-[clamp(2rem,4.2vw,3.4rem)] text-white">
            Find what works. Ship what&apos;s next.
          </h2>
        </div>

        <p className="relative mx-auto mt-6 max-w-[50ch] text-[15.5px] text-white/60">
          {COMPONENT_COUNT} components, one file each, nothing to install and nothing to upgrade
          later. Copy it from the browser or pull it with the CLI.
        </p>

        <div className="relative mt-10 flex flex-wrap items-center justify-center gap-2.5">
          <Link to="/components" className="g-btn">
            Browse the archive
            <ArrowRight size={16} strokeWidth={2.5} />
          </Link>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center rounded-full border border-white/25 px-6 text-[15px] font-bold text-white transition-colors hover:border-white/60"
          >
            Star on GitHub
          </a>
          <CopyLine command="npx rewampui add --all" dark />
        </div>
      </div>
    </section>
  );
}

export default ClosingBanner;

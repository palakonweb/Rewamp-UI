import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

import { COMPONENT_COUNT, REPO_URL } from './galleryData';
import { CopyLine, Reveal } from './galleryBits';

/* ═══════════════════════════════════════════════════════════════════
   Closing - the page's one dark block, and the only place that asks
   for anything. One statement, one line of sub-copy, two actions and
   the install command.
   ═══════════════════════════════════════════════════════════════════ */
export function ClosingBanner() {
  return (
    <section
      id="get-started"
      className="mx-auto w-full max-w-[1240px] px-4 pb-24 sm:px-8 md:pb-32"
    >
      <Reveal className="relative overflow-hidden rounded-[28px] bg-[var(--g-ink)] px-6 py-24 text-center md:px-16 md:py-28">
        {/* A single soft light from above, so the block reads as a
            surface rather than as a flat swatch. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 -top-1/2 h-[140%]"
          style={{
            background:
              'radial-gradient(60% 50% at 50% 60%, rgba(255,255,255,0.09), transparent 70%)',
          }}
        />

        <h2 className="relative mx-auto max-w-[18ch] text-[clamp(1.9rem,3.8vw,3rem)] text-white">
          Find what works. Ship what&apos;s next.
        </h2>

        <p className="relative mx-auto mt-5 max-w-[46ch] text-[15px] text-white/55">
          {COMPONENT_COUNT} components, one file each. Nothing to install, nothing to upgrade
          later.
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
      </Reveal>
    </section>
  );
}

export default ClosingBanner;

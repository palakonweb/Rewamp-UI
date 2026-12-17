import React from 'react';

import GlassLoader, { glassLoaderVariants } from './GlassLoader';

/* ═══════════════════════════════════════════════════════════════════
   Glass Loader - every variant at once.

   Each one is a canvas that paints its own glassy field, so the demo is
   just the nine of them on a grid with their names underneath. The
   labels are hidden from assistive tech: nine "Loading" roles on one
   page say nothing useful.
   ═══════════════════════════════════════════════════════════════════ */

export default function GlassLoaderShowcase() {
  return (
    <div className="w-full h-full flex items-center justify-center p-4 sm:p-8">
      <div className="grid grid-cols-3 gap-x-8 gap-y-6 sm:gap-x-14 sm:gap-y-9">
        {glassLoaderVariants.map((variant) => (
          <div key={variant} className="flex flex-col items-center gap-2">
            <GlassLoader variant={variant} size={48} label="" />
            <span className="font-mono text-[10px] tracking-wide text-black/40 dark:text-white/40 select-none">
              {variant}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

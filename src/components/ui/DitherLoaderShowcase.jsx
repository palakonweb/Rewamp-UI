import React from 'react';

import DitherLoader, { ditherLoaderVariants } from './DitherLoader';

/* ═══════════════════════════════════════════════════════════════════
   Dither Loader - every variant at once.

   Same shape as the glass set, drawn instead as square pixels on an
   ordered Bayer threshold. Labels are hidden from assistive tech: nine
   "Loading" roles on one page say nothing useful.
   ═══════════════════════════════════════════════════════════════════ */

export default function DitherLoaderShowcase() {
  return (
    <div className="w-full h-full flex items-center justify-center p-4 sm:p-8">
      <div className="grid grid-cols-3 gap-x-8 gap-y-6 sm:gap-x-14 sm:gap-y-9">
        {ditherLoaderVariants.map((variant) => (
          <div key={variant} className="flex flex-col items-center gap-2">
            <DitherLoader variant={variant} size={48} label="" />
            <span className="font-mono text-[10px] tracking-wide text-black/40 dark:text-white/40 select-none">
              {variant}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

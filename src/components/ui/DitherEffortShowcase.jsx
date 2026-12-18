import React from 'react';

import { DitherEffort } from './ThinkingEffort';

/* ═══════════════════════════════════════════════════════════════════
   Dither Effort - the four levels, drawn as pixels.

   One of the two faces ThinkingEffort ships; the glass one is its own
   entry, because the choice between them is a design decision and not
   a prop a visitor should have to find.
   ═══════════════════════════════════════════════════════════════════ */

export default function DitherEffortShowcase() {
  return (
    <div className="w-full h-full flex items-center justify-center p-6 sm:p-10">
      <div className="w-full max-w-[420px]">
        <DitherEffort />
      </div>
    </div>
  );
}

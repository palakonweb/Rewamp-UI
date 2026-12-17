import React from 'react';

import HalftoneDotCursor from './HalftoneDotCursor';

/* ═══════════════════════════════════════════════════════════════════
   Halftone Dot Cursor - the field, filling the stage.

   The component is the frame: it paints into a canvas sized to its own
   box, so the demo gives it the whole stage and nothing to read.
   ═══════════════════════════════════════════════════════════════════ */

export default function HalftoneDotCursorShowcase() {
  return (
    <div className="w-full h-full p-1 sm:p-4 select-none">
      <HalftoneDotCursor
        spacing={12}
        maxDotRadius={4.8}
        minDotRadius={0.7}
        influenceRadius={55}
        trailLifetime={1200}
        darkColor="#9C8EB8"
        lightColor="#B8A7D6"
        className="w-full h-full rounded-[24px] bg-[#121018] dark:bg-[#09080E] border border-black/10 dark:border-white/12 shadow-2xl cursor-default overflow-hidden relative"
      />
    </div>
  );
}

HalftoneDotCursorShowcase.customTitle = 'Halftone Dot Cursor';
HalftoneDotCursorShowcase.customSlug = 'halftone-dot-cursor';

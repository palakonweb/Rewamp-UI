import React from 'react';

import LiquidFAQ from './LiquidFAQ';

/* ═══════════════════════════════════════════════════════════════════
   Liquid FAQ - the five rows, and nothing else.

   It ships its own questions and sizes itself from the box it is in,
   so the demo only has to give it a column and get out of the way.
   ═══════════════════════════════════════════════════════════════════ */

export default function LiquidFAQShowcase() {
  return (
    <div className="w-full h-full flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-[520px]">
        <LiquidFAQ />
      </div>
    </div>
  );
}

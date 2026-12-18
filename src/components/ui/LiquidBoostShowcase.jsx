import React from 'react';

import LiquidBoost from './LiquidBoost';

/* ═══════════════════════════════════════════════════════════════════
   Liquid Boost - the control, and nothing else.

   It opens on hover and sizes itself (246px closed, 436px open, both
   capped at 100%), so the demo gives it a box wide enough for the open
   state and lets it do the rest. It starts closed: the collapse is the
   point, and a demo that skips it shows half the component.
   ═══════════════════════════════════════════════════════════════════ */

export default function LiquidBoostShowcase() {
  return (
    <div className="w-full h-full flex items-center justify-center p-6 sm:p-10">
      <div className="w-full max-w-[436px]">
        <LiquidBoost />
      </div>
    </div>
  );
}

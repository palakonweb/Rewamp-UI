import React, { useState } from 'react';

import LiquidGlassNav from './LiquidGlassNav';

/* ═══════════════════════════════════════════════════════════════════
   Liquid Glass Nav - the pill, and nothing else.

   It used to sit on a backdrop of its own - a colour wash and a band
   of rules for the rim to bend - which was a second background inside
   the gallery's. The stage is the only surface now; the pill still
   carries its own theme switch, which is what the state is for.
   ═══════════════════════════════════════════════════════════════════ */

export default function LiquidGlassNavShowcase() {
  const [theme, setTheme] = useState('light');

  return (
    <div className="flex h-full w-full items-center justify-center p-6">
      <LiquidGlassNav theme={theme} onToggleTheme={setTheme} />
    </div>
  );
}

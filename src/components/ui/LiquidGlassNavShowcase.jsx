import React, { useState } from 'react';

import LiquidGlassNav from './LiquidGlassNav';

/* ═══════════════════════════════════════════════════════════════════
   Liquid Glass Nav - the pill, over something worth refracting.

   Glass is only glass against a backdrop. A nav floating on a flat
   grey shows a rim light and nothing else, so the stage puts a band
   of colour and a column of text behind it: the rim then bends real
   edges, which is the whole point of the material.

   The stage carries its own theme so the switch in the pill has
   somewhere to land.
   ═══════════════════════════════════════════════════════════════════ */

export default function LiquidGlassNavShowcase() {
  const [theme, setTheme] = useState('light');
  const dark = theme === 'dark';

  return (
    <div
      className="relative w-full h-full overflow-hidden transition-colors duration-500"
      style={{ background: dark ? '#0d0f14' : '#eef1f6' }}
    >
      {/* The backdrop: soft colour, and hard edges for the rim to bend. */}
      <div
        aria-hidden
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: dark ? 0.5 : 0.85,
          background:
            'radial-gradient(60% 55% at 18% 24%, #ff9bd2 0%, transparent 62%),' +
            'radial-gradient(55% 50% at 82% 30%, #7cc5ff 0%, transparent 60%),' +
            'radial-gradient(70% 60% at 50% 96%, #ffd98a 0%, transparent 58%)',
        }}
      />
      <div
        aria-hidden
        className="absolute inset-x-0 top-[42%] h-20"
        style={{
          background: dark
            ? 'repeating-linear-gradient(90deg, rgb(255 255 255 / 0.10) 0 2px, transparent 2px 22px)'
            : 'repeating-linear-gradient(90deg, rgb(0 0 0 / 0.12) 0 2px, transparent 2px 22px)',
        }}
      />

      <div className="relative flex h-full items-center justify-center p-6">
        <LiquidGlassNav theme={theme} onToggleTheme={setTheme} />
      </div>
    </div>
  );
}

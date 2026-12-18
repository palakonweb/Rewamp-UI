import React from 'react';

import { LiquidEffort } from './ThinkingEffort';

/* ═══════════════════════════════════════════════════════════════════
   Liquid Effort - the four levels, drawn in glass.

   The second of ThinkingEffort's two faces. Same control, same keys,
   same four levels; only the material differs.
   ═══════════════════════════════════════════════════════════════════ */

export default function LiquidEffortShowcase() {
  return (
    <div className="w-full h-full flex items-center justify-center p-6 sm:p-10">
      <div className="w-full max-w-[420px]">
        <LiquidEffort />
      </div>
    </div>
  );
}

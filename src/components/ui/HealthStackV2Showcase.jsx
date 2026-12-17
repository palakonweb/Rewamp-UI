import React from 'react';

import HealthStackV2 from './HealthStackV2';

/* ═══════════════════════════════════════════════════════════════════
   Health Stack - the card stack, and nothing else.

   It sizes itself (min(92%, 504px, 80svh)) and ships its own sample
   readings, so the demo is just the component centred on the stage.
   ═══════════════════════════════════════════════════════════════════ */

export default function HealthStackV2Showcase() {
  return (
    <div className="w-full h-full flex items-center justify-center p-2 sm:p-4">
      <HealthStackV2 />
    </div>
  );
}

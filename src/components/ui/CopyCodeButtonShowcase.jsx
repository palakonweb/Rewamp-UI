import React from 'react';

import CopyCodeButton from './CopyCodeButton';

/* ═══════════════════════════════════════════════════════════════════
   Copy Code Button - the pill, and nothing else.

   It reads the surface it sits on, so the demo hands it no theme and
   lets the page toggle carry through.
   ═══════════════════════════════════════════════════════════════════ */

export default function CopyCodeButtonShowcase() {
  return (
    <div className="w-full h-full flex items-center justify-center p-6 sm:p-10">
      <div className="w-full max-w-sm">
        <CopyCodeButton />
      </div>
    </div>
  );
}

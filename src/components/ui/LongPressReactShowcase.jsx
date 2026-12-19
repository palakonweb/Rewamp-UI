import React from 'react';

import LongPressReact from './LongPressReact';

/* ═══════════════════════════════════════════════════════════════════
   Long Press React - one message, and the reactions it takes.

   The interaction is the hold, so the demo is the bubble and nothing
   else: press it and keep pressing. It ships its own six emoji and
   its own line of text.
   ═══════════════════════════════════════════════════════════════════ */

export default function LongPressReactShowcase() {
  return (
    <div className="w-full h-full flex items-center justify-center p-6 sm:p-10">
      <LongPressReact />
    </div>
  );
}

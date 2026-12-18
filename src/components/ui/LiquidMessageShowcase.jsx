import React from 'react';

import LiquidMessage from './LiquidMessage';

/* ═══════════════════════════════════════════════════════════════════
   Liquid Message - the composer, and nothing else.

   With no onSend it keeps what it is given to itself, so the demo
   hands it no handler: attach, type and send all work, and nothing
   leaves the page.
   ═══════════════════════════════════════════════════════════════════ */

export default function LiquidMessageShowcase() {
  return (
    <div className="w-full h-full flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-[560px]">
        <LiquidMessage />
      </div>
    </div>
  );
}

import React from 'react';

import { DurationBookCallButton } from './DurationBookCallButton';

/* ═══════════════════════════════════════════════════════════════════
   Duration Book Call Button - the button, and nothing else.

   With no onBook it runs its own demo booking, so the stage needs to
   hand it nothing; it reads the surface it sits on for its theme.
   ═══════════════════════════════════════════════════════════════════ */

export default function DurationBookCallButtonShowcase() {
  return (
    <div className="w-full h-full flex items-center justify-center p-6 sm:p-10">
      <DurationBookCallButton />
    </div>
  );
}

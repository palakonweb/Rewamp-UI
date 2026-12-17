import React from 'react';

import BookACallButton from './BookACallButton';

/* ═══════════════════════════════════════════════════════════════════
   Book A Call Button - the button, and nothing else.

   It reads the surface it sits on (a data-theme or .dark ancestor, then
   the OS preference), so the demo hands it no theme and lets it look.
   ═══════════════════════════════════════════════════════════════════ */

export default function BookACallButtonShowcase() {
  return (
    <div className="w-full h-full flex items-center justify-center p-6 sm:p-12">
      <BookACallButton />
    </div>
  );
}

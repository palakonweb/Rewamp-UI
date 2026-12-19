import React from 'react';

import EmojiBoard from './EmojiBoard';

/* ═══════════════════════════════════════════════════════════════════
   Emoji Board - the picker, open.

   It is the whole component: ten categories, search, skin tones and a
   recents row it keeps itself. The demo gives it a column and stays
   out of the way; picking one is reported and nothing leaves the page.
   ═══════════════════════════════════════════════════════════════════ */

export default function EmojiBoardShowcase() {
  return (
    <div className="w-full h-full flex items-center justify-center p-3 sm:p-5">
      <EmojiBoard />
    </div>
  );
}

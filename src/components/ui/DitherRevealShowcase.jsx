import React, { useEffect, useState } from 'react';

import DitherReveal from './DitherReveal';

/* ═══════════════════════════════════════════════════════════════════
   Dither Reveal - one image, arriving.

   The reveal is the whole component, and it only happens once, so the
   demo replays it: a key change remounts it every few seconds, which
   is the only way a visitor who arrived late sees what it does.
   ═══════════════════════════════════════════════════════════════════ */

export default function DitherRevealShowcase() {
  const [run, replay] = useState(0);

  useEffect(() => {
    const id = setInterval(() => replay((n) => n + 1), 7000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="w-full h-full flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-[360px]">
        <DitherReveal
          key={run}
          src="/images/cats/moon-cat.jpg"
          alt="A black cat on a windowsill, watching a full moon"
          caption="Waking the cat…"
          aspect={1}
          estimatedDuration={4200}
        />
      </div>
    </div>
  );
}

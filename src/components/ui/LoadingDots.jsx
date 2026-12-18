import React, { useEffect, useState } from 'react';

/* ═══════════════════════════════════════════════════════════════════
   LoadingDots - three dots, and only when the wait is real.

   The stage used to fall back to a card-shaped skeleton, which was a
   grey rectangle standing in for a component it could not know the
   shape of. Most chunks arrive in well under a second, so what a
   visitor saw was a flash of grey and then the thing itself: the
   skeleton reported the loading rather than covering it.

   This shows nothing at all for the first two seconds, which is the
   whole point - a wait that short is better left alone than filled.
   Past that the chunk is genuinely slow, and three dots say so
   without pretending to know what is coming.
   ═══════════════════════════════════════════════════════════════════ */

const APPEAR_AFTER = 2000;

export default function LoadingDots({ delay = APPEAR_AFTER }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShow(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  if (!show) return null;

  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full w-full items-center justify-center gap-1.5"
    >
      <style>{css}</style>
      <i className="rw-dot" />
      <i className="rw-dot" />
      <i className="rw-dot" />
    </div>
  );
}

const css = `
.rw-dot{display:block;width:7px;height:7px;border-radius:50%;background:var(--text-subtle,#8a8a8a);animation:rw-dot-pulse 1.1s ease-in-out infinite}
.rw-dot:nth-child(2){animation-delay:.16s}
.rw-dot:nth-child(3){animation-delay:.32s}
@keyframes rw-dot-pulse{0%,80%,100%{opacity:.25;transform:scale(.78)}40%{opacity:1;transform:scale(1)}}
@media(prefers-reduced-motion:reduce){.rw-dot{animation:none;opacity:.55}}
`;

import React, { useRef, useState } from 'react';

import DitherThemeToggle from './DitherThemeToggle';

/* ═══════════════════════════════════════════════════════════════════
   Dither Theme Toggle - the demo.

   A surface, a switch in the middle of it, and nothing else: the
   component is the transition, so the demo gives it a plain field to
   cross and stays out of the way.

   The toggle is pointed at this panel rather than the document (the
   `target` prop), which is the same reveal a whole page would get,
   scoped to one element.
   ═══════════════════════════════════════════════════════════════════ */

export default function DitherThemeToggleShowcase() {
  const [dark, setDark] = useState(false);
  const panel = useRef(null);

  return (
    <div className="flex h-full w-full items-center justify-center p-4 sm:p-8">
      <div
        ref={panel}
        className="flex h-full max-h-[420px] w-full max-w-[680px] flex-col items-center justify-center gap-5 rounded-[22px]"
        style={{
          background: dark ? '#0d0d0d' : '#f6f6f6',
          color: dark ? '#f5f5f5' : '#121212',
          boxShadow: `inset 0 0 0 1px ${dark ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.07)'}`,
        }}
      >
        <DitherThemeToggle value={dark} onChange={setDark} target={panel} />

        <p
          className="text-[13px] font-medium tracking-[-0.01em]"
          style={{ color: dark ? '#9a9a9a' : '#6e6e6e' }}
        >
          {dark ? 'Dark' : 'Light'}
        </p>
      </div>
    </div>
  );
}

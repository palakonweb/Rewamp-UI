import React from 'react';

import LiquidTodo from './LiquidTodo';

/* ═══════════════════════════════════════════════════════════════════
   Liquid Todo - the list, with its own three tasks.

   Ticking one sends it to the bottom, so the demo needs nothing but a
   column wide enough to watch a row travel.
   ═══════════════════════════════════════════════════════════════════ */

export default function LiquidTodoShowcase() {
  return (
    <div className="w-full h-full flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-[440px]">
        <LiquidTodo />
      </div>
    </div>
  );
}

import React from 'react';

import LiquidColorPicker from './LiquidColorPicker';

/* ═══════════════════════════════════════════════════════════════════
   Liquid Color Picker - the control, open, and nothing else.

   It caps its own width at 434px and carries its own CSS, so the demo
   centres it and starts with the palette open: shut, there would be
   nothing on the stage to look at.
   ═══════════════════════════════════════════════════════════════════ */

export default function LiquidColorPickerShowcase() {
  return (
    <div className="w-full h-full flex items-center justify-center p-4 sm:p-6">
      <LiquidColorPicker defaultOpen />
    </div>
  );
}

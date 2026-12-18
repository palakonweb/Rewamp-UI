import React from 'react';

import LiquidColorPicker from './LiquidColorPicker';

/* ═══════════════════════════════════════════════════════════════════
   Liquid Color Picker - the control, open, and nothing else.

   The palette is `position:absolute; bottom:100%`: it renders above the
   rail and outside the control's own box, so the control's height is
   the rail and the hex pill alone. Centring that put the rail in the
   middle of the stage and hung the palette off the top edge, where it
   was cut in half.

   So the band the palette needs is reserved as padding above it. The
   wrapper is then as tall as what you can actually see, which is what
   both stages measure and centre: the detail page's 16:10 panel, and
   the archive tile, which scales a showcase down to fit.

   The width is fixed rather than left at the component's own 434px
   maximum. Everything in it is sized in container query units off that
   width - the pad is 58cqw - so the width is what decides whether the
   whole control clears the shorter of the two stages.
   ═══════════════════════════════════════════════════════════════════ */

const WIDTH = 300;

/* 12 section margin + 57 header + 174 pad (58cqw) + 20 + 21 presets
   + 18 section padding + 32 section margin. */
const PALETTE = 334;

export default function LiquidColorPickerShowcase() {
  return (
    <div className="w-full h-full flex items-center justify-center p-3 sm:p-5">
      <div className="w-full" style={{ maxWidth: WIDTH, paddingTop: PALETTE }}>
        <LiquidColorPicker defaultOpen />
      </div>
    </div>
  );
}

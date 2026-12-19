import React from 'react';

import LiquidColorPicker from './LiquidColorPicker';

/* ═══════════════════════════════════════════════════════════════════
   Liquid Color Picker - the control, closed, and the room its
   palette needs above it.

   It opens on the toggle, which is the point of the component, so the
   demo starts closed (owner's instruction, 2026-12-19). It used to
   mount with defaultOpen, which left the toggle with nothing to do on
   the first click but close something the visitor never saw open.

   The palette is `position:absolute; bottom:100%`: it renders above the
   rail and outside the control's own box, so the control's height is
   the rail and the hex pill alone. Centring that put the rail in the
   middle of the stage and hung the palette off the top edge, where it
   was cut in half.

   So the band the palette needs is reserved as padding above it,
   whether it is open or not: the control does not jump when the
   palette appears, and the whole palette is on screen the moment it
   does. The wrapper is then as tall as what you can actually see,
   which is what both stages measure and centre: the detail page's
   16:10 panel, and the archive tile, which scales a showcase down to
   fit.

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
        <LiquidColorPicker />
      </div>
    </div>
  );
}

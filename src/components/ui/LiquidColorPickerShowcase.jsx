import React, { useEffect, useRef, useState } from 'react';

import LiquidColorPicker from './LiquidColorPicker';

/* ═══════════════════════════════════════════════════════════════════
   Liquid Color Picker - the control, closed, and the room its palette
   needs above it.

   It opens on the toggle, which is the point of the component, so the
   demo starts closed (owner's instruction, 2026-12-19).

   The palette is `position:absolute; bottom:100%`: it renders above the
   rail and outside the control's own box, so the control's height is
   the rail and the hex pill alone. The room it needs is therefore
   reserved rather than discovered - the control does not jump when the
   palette opens, and the whole palette is there the moment it does.

   Reserving it is not enough on its own, which is what went wrong
   before: the demo asked for 472px of stage and the detail page's
   preview panel is a 16:10 box inside a 780px column, so it had about
   400px to give and the panel is `overflow:hidden`. The control is
   centred in that box, so the overflow came off the top - exactly
   where the palette is. It opened into the clipped band and looked
   like it had not opened at all.

   So the demo now measures its stage and scales to fit it, down to the
   archive tile and up to fullscreen. Scaling, not shrinking: the
   control is laid out at its natural 300px and the whole thing is
   transformed, so every container-query size inside it (the pad is
   58cqw, the lens 21cqw) keeps its proportions.
   ═══════════════════════════════════════════════════════════════════ */

/* The control's natural width, and the full height of demo + palette:
   12 section margin + 57 header + 174 pad (58cqw) + 20 + 21 presets
   + 18 section padding + 32 section margin = 334 above the control,
   then 60 rail + 78 hex pill = 138 of control. */
const WIDTH = 300;
const HEIGHT = 472;

export default function LiquidColorPickerShowcase() {
  const stage = useRef(null);
  const [scale, setScale] = useState(1);

  /* The box measured is the stage, whose size does not depend on what
     is drawn inside it, so there is no resize loop here. */
  useEffect(() => {
    const node = stage.current;
    if (!node || typeof ResizeObserver === 'undefined') return undefined;

    const fit = (width, height) => {
      if (!width || !height) return;
      setScale(Math.min(1, width / WIDTH, height / HEIGHT));
    };

    const observer = new ResizeObserver(([entry]) => {
      const box = entry.contentRect;
      fit(box.width, box.height);
    });
    observer.observe(node);
    fit(node.clientWidth, node.clientHeight);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={stage}
      className="flex h-full w-full items-center justify-center overflow-hidden p-3 sm:p-5"
    >
      <div
        style={{
          width: WIDTH,
          height: HEIGHT,
          display: 'flex',
          alignItems: 'flex-end',
          flexShrink: 0,
          transform: `scale(${scale})`,
          transformOrigin: 'center',
        }}
      >
        <div style={{ width: '100%' }}>
          <LiquidColorPicker />
        </div>
      </div>
    </div>
  );
}

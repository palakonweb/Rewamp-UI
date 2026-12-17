import React from 'react';

import GraphKitFrame from './GraphKitFrame';
import { TrafficGlobe } from './GraphKit';

/* ═══════════════════════════════════════════════════════════════════
   Traffic Globe - the dotted globe, spinning, with its city list.

   The canvas is square and takes its size from the card around it, so
   the frame only caps that width and hands down the site's theme.
   ═══════════════════════════════════════════════════════════════════ */

export default function TrafficGlobeShowcase() {
  return (
    <GraphKitFrame
      width={430}
      render={(theme) => <TrafficGlobe theme={theme} />}
    />
  );
}

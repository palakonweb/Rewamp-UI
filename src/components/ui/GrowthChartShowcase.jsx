import React from 'react';

import GraphKitFrame from './GraphKitFrame';
import { GrowthChart } from './GraphKit';

/* ═══════════════════════════════════════════════════════════════════
   Growth Chart - one card, two periods compared, switchable.

   The card sizes everything in container query units off its own width,
   so the frame only caps that width and hands down the site's theme.
   ═══════════════════════════════════════════════════════════════════ */

export default function GrowthChartShowcase() {
  return (
    <GraphKitFrame
      width={430}
      render={(theme) => <GrowthChart theme={theme} />}
    />
  );
}

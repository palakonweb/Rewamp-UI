import React from 'react';

import GraphKitFrame from './GraphKitFrame';
import { AreaChart } from './GraphKit';

/* ═══════════════════════════════════════════════════════════════════
   Area Chart - one card, the same series as a filled area.

   The card sizes everything in container query units off its own width,
   so the frame only caps that width and hands down the site's theme.
   ═══════════════════════════════════════════════════════════════════ */

export default function AreaChartShowcase() {
  return (
    <GraphKitFrame
      width={430}
      render={(theme) => <AreaChart theme={theme} />}
    />
  );
}

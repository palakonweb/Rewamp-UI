import React from 'react';

import GraphKitFrame from './GraphKitFrame';
import { GlowCashChart } from './GraphKit';

/* ═══════════════════════════════════════════════════════════════════
   Glow Cash Chart - one card, net cash flow as glowing columns.

   The card sizes everything in container query units off its own width,
   so the frame only caps that width and hands down the site's theme.
   ═══════════════════════════════════════════════════════════════════ */

export default function GlowCashChartShowcase() {
  return (
    <GraphKitFrame
      width={430}
      render={(theme) => <GlowCashChart theme={theme} />}
    />
  );
}

import React from 'react';

import GraphKitFrame from './GraphKitFrame';
import { DotPlanChart } from './GraphKit';

/* ═══════════════════════════════════════════════════════════════════
   Dot Plan Chart - one card, the daily readings against their plan.

   The card sizes everything in container query units off its own width,
   so the frame only caps that width and hands down the site's theme.
   ═══════════════════════════════════════════════════════════════════ */

export default function DotPlanChartShowcase() {
  return (
    <GraphKitFrame
      width={430}
      render={(theme) => <DotPlanChart theme={theme} />}
    />
  );
}

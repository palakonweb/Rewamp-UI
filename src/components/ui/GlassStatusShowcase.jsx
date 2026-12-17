import React from 'react';

import StatusDemoFrame from './StatusDemoFrame';
import GlassStatus, { statuses } from './GlassStatus';

/* ═══════════════════════════════════════════════════════════════════
   Glass Status - every state, listed.

   The badge carries its own glass and its own face, so it needs no
   theme prop: the shared frame hands one down and this one ignores it.
   ═══════════════════════════════════════════════════════════════════ */

export default function GlassStatusShowcase() {
  return (
    <StatusDemoFrame
      states={statuses}
      columns={2}
      render={(status) => <GlassStatus status={status} />}
    />
  );
}

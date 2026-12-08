import React from 'react';
import StatusDemoFrame from './StatusDemoFrame';
import CatBadge, { CAT_PRESETS } from './CatBadge';

const STATES = Object.keys(CAT_PRESETS);

export default function CatBadgeShowcase() {
  return (
    <StatusDemoFrame
      states={STATES}
      columns={2}
      gap="gap-3"
      render={(status, theme) => <CatBadge status={status} theme={theme} />}
    />
  );
}

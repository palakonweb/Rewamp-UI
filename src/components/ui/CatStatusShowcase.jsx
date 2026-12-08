import React from 'react';
import StatusDemoFrame from './StatusDemoFrame';
import CatStatus, { CAT_LABELS } from './CatStatus';

const STATES = Object.keys(CAT_LABELS);

export default function CatStatusShowcase() {
  return (
    <StatusDemoFrame
      states={STATES}
      render={(state, theme) => <CatStatus state={state} theme={theme} variant="pixel" />}
    />
  );
}

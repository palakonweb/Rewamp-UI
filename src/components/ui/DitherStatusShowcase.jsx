import React from 'react';
import StatusDemoFrame from './StatusDemoFrame';
import DitherStatus, { DITHER_LABELS } from './DitherStatus';

const STATES = Object.keys(DITHER_LABELS);

export default function DitherStatusShowcase() {
  return (
    <StatusDemoFrame
      title="Dither status"
      states={STATES}
      render={(state, theme) => (
        <DitherStatus state={state} theme={theme} style={{ fontSize: 13 }} />
      )}
    />
  );
}

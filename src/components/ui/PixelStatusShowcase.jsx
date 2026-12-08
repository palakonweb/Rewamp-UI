import React from 'react';
import StatusDemoFrame from './StatusDemoFrame';
import PixelStatus, { PIXEL_LABELS } from './PixelStatus';

const STATES = Object.keys(PIXEL_LABELS);

export default function PixelStatusShowcase() {
  return (
    <StatusDemoFrame
      title="Pixel status"
      states={STATES}
      render={(state, theme) => (
        <PixelStatus state={state} theme={theme} style={{ fontSize: 13 }} />
      )}
    />
  );
}

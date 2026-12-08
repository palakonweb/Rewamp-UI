import React from 'react';
import StatusDemoFrame from './StatusDemoFrame';
import NoiseStatus, { NOISE_LABELS } from './NoiseStatus';

const STATES = Object.keys(NOISE_LABELS);

export default function NoiseStatusShowcase() {
  return (
    <StatusDemoFrame
      title="Noise status"
      states={STATES}
      render={(state, theme) => (
        <NoiseStatus state={state} theme={theme} style={{ fontSize: 13 }} />
      )}
    />
  );
}

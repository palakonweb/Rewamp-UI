import React from 'react';
import CommandSearch from './CommandSearch';

export default function CommandSearchShowcase() {
  return (
    // Centred, with headroom below: the panel opens downward and should not
    // be clipped by the preview frame.
    <div className="w-full h-full flex items-start justify-center px-6 pt-10 pb-6 min-h-[440px]">
      <div className="w-full max-w-[420px]">
        <CommandSearch />
      </div>
    </div>
  );
}

import React from 'react';
import CommandSearch from './CommandSearch';

export default function CommandSearchShowcase() {
  return (
    // The panel expands downward, so the demo pins the pill near the top and
    // leaves room below instead of centring it and letting the list overflow.
    <div className="w-full h-full flex items-start justify-center px-6 pt-8 pb-6 min-h-[420px]">
      <CommandSearch />
    </div>
  );
}

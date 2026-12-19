import React, { useEffect, useState } from 'react';

import DitherToggle from './DitherToggle';
import { getSiteTheme, setSiteTheme, SITE_THEME_EVENT } from '../../lib/siteTheme';

/* ═══════════════════════════════════════════════════════════════════
   Dither Toggle - the demo: the switch, and nothing else.

   Checked means daylight, so it reads the site's own theme inverted and
   writes it back; the page around it is the demo.
   ═══════════════════════════════════════════════════════════════════ */

export default function DitherToggleShowcase() {
  const [day, setDay] = useState(() => getSiteTheme() !== 'dark');

  useEffect(() => {
    const sync = () => setDay(getSiteTheme() !== 'dark');
    window.addEventListener(SITE_THEME_EVENT, sync);
    return () => window.removeEventListener(SITE_THEME_EVENT, sync);
  }, []);

  return (
    <div className="flex h-full w-full items-center justify-center p-6">
      <DitherToggle
        width={240}
        checked={day}
        onCheckedChange={(next) => {
          setDay(next);
          setSiteTheme(next ? 'light' : 'dark');
        }}
      />
    </div>
  );
}

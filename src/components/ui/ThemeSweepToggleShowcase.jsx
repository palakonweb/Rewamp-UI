import React, { useEffect, useState } from 'react';

import ThemeSweepToggle from './ThemeSweepToggle';
import { getSiteTheme, setSiteTheme, SITE_THEME_EVENT } from '../../lib/siteTheme';

/* ═══════════════════════════════════════════════════════════════════
   Theme Sweep Toggle - the demo: the switch, and nothing else.

   It drives the site's own theme and sweeps the whole page, as in the
   reference, so the page around it is the demo.
   ═══════════════════════════════════════════════════════════════════ */

export default function ThemeSweepToggleShowcase() {
  const [dark, setDark] = useState(() => getSiteTheme() === 'dark');

  useEffect(() => {
    const sync = () => setDark(getSiteTheme() === 'dark');
    window.addEventListener(SITE_THEME_EVENT, sync);
    return () => window.removeEventListener(SITE_THEME_EVENT, sync);
  }, []);

  const change = (next) => {
    setDark(next);
    setSiteTheme(next ? 'dark' : 'light');
  };

  return (
    <div className="flex h-full w-full items-center justify-center">
      <div style={{ transform: 'scale(1.6)' }}>
        <ThemeSweepToggle value={dark} onChange={change} />
      </div>
    </div>
  );
}

import React, { useEffect, useState } from 'react';

import LiquidGlassNav from './LiquidGlassNav';
import { getSiteTheme, setSiteTheme, SITE_THEME_EVENT } from '../../lib/siteTheme';

/* ═══════════════════════════════════════════════════════════════════
   Liquid Glass Nav - the pill, and nothing else.

   It used to sit on a backdrop of its own - a colour wash and a band
   of rules for the rim to bend - which was a second background inside
   the gallery's. The stage is the only surface now.

   That made the nav's own mode matter: its ink is white on dark and
   near-black on light, and the demo was starting it on light whatever
   the page was doing, so on a dark stage the icons were dark on dark.
   It starts from the site's theme now and follows it, and the switch in
   the pill sets the site's theme: a nav's theme switch changes the page,
   and flipping only the pill put white icons on a white stage.
   ═══════════════════════════════════════════════════════════════════ */

export default function LiquidGlassNavShowcase() {
  const [theme, setTheme] = useState(getSiteTheme);

  useEffect(() => {
    const sync = () => setTheme(getSiteTheme());
    window.addEventListener(SITE_THEME_EVENT, sync);
    const watch = new MutationObserver(sync);
    watch.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class'],
    });
    return () => {
      window.removeEventListener(SITE_THEME_EVENT, sync);
      watch.disconnect();
    };
  }, []);

  return (
    <div className="flex h-full w-full items-center justify-center p-6">
      <LiquidGlassNav theme={theme} onToggleTheme={setSiteTheme} />
    </div>
  );
}

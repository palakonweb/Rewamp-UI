import React, { useEffect, useState } from 'react';

import { getSiteTheme, SITE_THEME_EVENT } from '../../lib/siteTheme';

/**
 * Docs-only scaffold shared by the GraphKit chart showcases.
 *
 * Every card in the kit is width:100% with container-type:inline-size, so it
 * takes its whole scale from whatever box it is given: this one centres it and
 * caps it, and hands down the site's own light/dark value so the cards follow
 * the page toggle. Not part of what the CLI installs - GraphKit.tsx is.
 */
function useSiteThemeValue() {
  const [theme, setTheme] = useState(getSiteTheme);

  useEffect(() => {
    const onChange = (e) => setTheme(e.detail?.theme || getSiteTheme());
    window.addEventListener(SITE_THEME_EVENT, onChange);
    const observer = new MutationObserver(() => setTheme(getSiteTheme()));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class'],
    });
    return () => {
      window.removeEventListener(SITE_THEME_EVENT, onChange);
      observer.disconnect();
    };
  }, []);

  return theme === 'dark' ? 'dark' : 'light';
}

function GraphKitFrame({ render, width = 430 }) {
  const theme = useSiteThemeValue();

  return (
    <div className="w-full h-full flex items-center justify-center p-3 sm:p-5">
      <div className="w-full" style={{ maxWidth: width }}>
        {render(theme)}
      </div>
    </div>
  );
}

export default GraphKitFrame;

import React, { useEffect, useState } from 'react';
import { getSiteTheme, SITE_THEME_EVENT } from '../../lib/siteTheme';

/**
 * Docs-only scaffold shared by the status-indicator showcases.
 *
 * Deliberately bare: every state is one row of a single vertical list, on the
 * page's own surface with no card, no background and no local theme switch.
 * The inks follow the site's light/dark toggle and nothing else. Not part of
 * what the CLI installs - the component files are.
 */
function useSiteStatusTheme() {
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

export function StatusDemoFrame({ states, render }) {
  const theme = useSiteStatusTheme();

  return (
    <div className="w-full h-full flex items-center justify-center px-6 py-8">
      <ul className="flex flex-col gap-4 list-none m-0 p-0">
        {states.map((s) => (
          <li key={s} className="flex items-center">
            {render(s, theme)}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default StatusDemoFrame;

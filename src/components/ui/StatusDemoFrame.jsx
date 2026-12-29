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

/** Split `states` into `n` lists of as-even length as possible, in order. */
function split(states, n) {
  if (n <= 1) return [states];
  const per = Math.ceil(states.length / n);
  return Array.from({ length: n }, (_, i) => states.slice(i * per, (i + 1) * per))
    .filter((col) => col.length > 0);
}

export function StatusDemoFrame({ states, render, columns = 1, gap = 'gap-4' }) {
  const theme = useSiteStatusTheme();
  const lists = split(states, columns);

  return (
    <div className="w-full h-full flex items-center justify-center px-1 sm:px-6 py-2 sm:py-8">
      <div className="flex items-start justify-center gap-x-5 sm:gap-x-14">
        {lists.map((col, i) => (
          <ul key={i} className={`flex flex-col ${gap} list-none m-0 p-0`}>
            {col.map((s) => (
              <li key={s} className="flex items-center">
                {render(s, theme)}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

export default StatusDemoFrame;

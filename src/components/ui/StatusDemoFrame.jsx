import React, { useEffect, useState } from 'react';
import { getSiteTheme, SITE_THEME_EVENT } from '../../lib/siteTheme';
import { STATUS_THEMES } from './status-core';

/**
 * Docs-only scaffold shared by the three status-indicator showcases.
 *
 * It follows the site theme by default and offers a local Light/Dark override
 * so both modes can be inspected without leaving the page. Not part of what
 * the CLI installs - the component files are.
 */
export function StatusDemoFrame({ title, states, render }) {
  const [siteTheme, setSiteTheme] = useState(getSiteTheme);
  const [override, setOverride] = useState(null);

  useEffect(() => {
    const onChange = (e) => setSiteTheme(e.detail?.theme || getSiteTheme());
    window.addEventListener(SITE_THEME_EVENT, onChange);
    const observer = new MutationObserver(() => setSiteTheme(getSiteTheme()));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class'],
    });
    return () => {
      window.removeEventListener(SITE_THEME_EVENT, onChange);
      observer.disconnect();
    };
  }, []);

  const theme = override ?? siteTheme;
  const c = STATUS_THEMES[theme];

  return (
    <div className="w-full h-full flex items-center justify-center p-4 sm:p-6">
      <div
        className="w-full max-w-[720px] rounded-2xl overflow-hidden transition-colors duration-300"
        style={{
          background: c.bg,
          border: `1px solid ${theme === 'dark' ? '#262626' : '#E5E5E5'}`,
        }}
      >
        {/* Header: title + local theme override */}
        <div
          className="flex items-center justify-between gap-4 px-4 py-2.5"
          style={{
            borderBottom: `1px solid ${theme === 'dark' ? '#1F1F1F' : '#EDEDED'}`,
          }}
        >
          <span
            className="text-[10px] font-semibold uppercase tracking-[0.18em]"
            style={{ color: c.dim }}
          >
            {title}
          </span>
          <div
            className="flex items-center rounded-full p-0.5 gap-0.5"
            style={{ background: theme === 'dark' ? '#161616' : '#F5F5F5' }}
          >
            {['light', 'dark'].map((t) => {
              const active = theme === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setOverride(t)}
                  aria-pressed={active}
                  className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold capitalize cursor-pointer transition-colors"
                  style={{
                    background: active ? c.fg : 'transparent',
                    color: active ? c.bg : c.dim,
                  }}
                >
                  {t}
                </button>
              );
            })}
          </div>
        </div>

        {/* State grid */}
        <div
          className="p-4 sm:p-5 grid gap-x-6 gap-y-3.5"
          style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}
        >
          {states.map((s) => (
            <div key={s} className="min-w-0">
              {render(s, theme)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default StatusDemoFrame;

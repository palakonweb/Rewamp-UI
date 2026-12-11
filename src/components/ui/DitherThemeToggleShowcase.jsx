import React, { useEffect, useState } from 'react';
import { Search, Star } from 'lucide-react';

import DitherThemeToggle from './DitherThemeToggle';
import { getSiteTheme, setSiteTheme, SITE_THEME_EVENT } from '../../lib/siteTheme';

/* ═══════════════════════════════════════════════════════════════════
   Dither Theme Toggle - the demo.

   The switch drives the site's own theme and sweeps the whole page,
   as in the reference: no `target`, so the band runs from the top of
   the window to the bottom across the sidebar, the dock and the demo
   alike. The panel below is just something for it to cross; it reads
   the same shared theme everything else does.
   ═══════════════════════════════════════════════════════════════════ */

export default function DitherThemeToggleShowcase() {
  const [dark, setDark] = useState(() => getSiteTheme() === 'dark');

  /* Follow the site theme when something else changes it - the docs
     dock has its own switch. */
  useEffect(() => {
    const sync = () => setDark(getSiteTheme() === 'dark');
    window.addEventListener(SITE_THEME_EVENT, sync);
    return () => window.removeEventListener(SITE_THEME_EVENT, sync);
  }, []);

  const change = (next) => {
    setDark(next);
    setSiteTheme(next ? 'dark' : 'light');
  };

  const t = dark
    ? { bg: '#0d0d0d', surface: '#171717', line: 'rgba(255,255,255,0.09)', ink: '#f5f5f5', ink2: '#9a9a9a' }
    : { bg: '#f6f6f6', surface: '#ffffff', line: 'rgba(0,0,0,0.07)', ink: '#121212', ink2: '#6e6e6e' };

  return (
    <div className="flex h-full w-full items-center justify-center p-4 sm:p-8">
      <div
        className="flex h-full max-h-[440px] w-full max-w-[700px] flex-col overflow-hidden rounded-[22px]"
        style={{ background: t.bg, color: t.ink, boxShadow: `inset 0 0 0 1px ${t.line}` }}
      >
        <div
          className="flex items-center justify-between px-5 py-3.5"
          style={{ borderBottom: `1px solid ${t.line}` }}
        >
          <span className="text-[13px] font-bold tracking-[-0.01em]">Workspace</span>
          <DitherThemeToggle value={dark} onChange={change} />
        </div>

        <div className="flex flex-1 flex-col gap-4 p-5 sm:p-7">
          <h3
            className="text-[24px] font-bold tracking-[-0.03em] sm:text-[28px]"
            style={{ textTransform: 'none' }}
          >
            Accordion
          </h3>
          <p className="max-w-[52ch] text-[13.5px] leading-relaxed" style={{ color: t.ink2 }}>
            A list of glass pills that each open into a card: the pill grows in width and
            height into a card with its content while the others make room.
          </p>

          <div
            className="flex items-start gap-3 rounded-2xl p-4"
            style={{ background: t.surface, boxShadow: `inset 0 0 0 1px ${t.line}` }}
          >
            <span
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full"
              style={{ background: t.bg, boxShadow: `inset 0 0 0 1px ${t.line}` }}
            >
              <Star className="h-4 w-4" strokeWidth={2} />
            </span>
            <div>
              <p className="text-[13.5px] font-bold">Starred by three people</p>
              <p className="mt-0.5 text-[12.5px]" style={{ color: t.ink2 }}>
                The sweep crosses the whole page, top to bottom.
              </p>
            </div>
          </div>

          <div
            className="mt-auto flex items-center gap-2 rounded-full px-3.5 py-2.5 text-[12.5px]"
            style={{ background: t.surface, color: t.ink2, boxShadow: `inset 0 0 0 1px ${t.line}` }}
          >
            <Search className="h-3.5 w-3.5" strokeWidth={2} />
            Search everything
          </div>
        </div>
      </div>
    </div>
  );
}

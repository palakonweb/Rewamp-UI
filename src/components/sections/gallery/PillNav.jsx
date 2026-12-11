import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

import { REPO_URL } from './galleryData';

/* ═══════════════════════════════════════════════════════════════════
   Floating pill nav - a single dark capsule centred over the hero.

   Flat, four items, no dropdowns: the page is now five bands, and a
   menu that opens a panel to list them would be more navigation than
   there is page. On small screens the capsule collapses to the mark
   plus a disclosure button.
   ═══════════════════════════════════════════════════════════════════ */

const LINKS = [
  { label: 'Gallery', href: '#gallery', hint: 'Six, running live' },
  { label: 'Components', to: '/components', hint: 'The whole archive' },
  { label: 'Docs', to: '/components/documentation', hint: 'Install and usage' },
  /* The sponsor band is not on the page; the repo is where sponsoring
     actually happens, so the link goes there rather than to a dead
     anchor. */
  { label: 'Sponsor', href: REPO_URL, hint: 'Back the archive' },
];

function PanelLink({ item }) {
  const inner = (
    <>
      <span className="block text-[13.5px] font-bold text-[var(--g-ink)]">{item.label}</span>
      <span className="mt-0.5 block text-[12px] text-[var(--g-ink-3)]">{item.hint}</span>
    </>
  );
  const cls = 'block rounded-xl px-3 py-2.5 transition-colors hover:bg-[var(--g-bg-3)]';
  return item.to ? (
    <Link to={item.to} className={cls}>
      {inner}
    </Link>
  ) : (
    <a href={item.href} className={cls}>
      {inner}
    </a>
  );
}

export function PillNav() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const itemCls =
    'rounded-full px-3.5 py-2 text-[13.5px] font-medium text-white/75 transition-colors hover:text-white';

  return (
    <div className="pointer-events-none absolute inset-x-0 top-5 z-50 flex justify-center px-4 md:top-7">
      <nav
        aria-label="Primary"
        className="pointer-events-auto flex h-14 max-w-full items-center gap-1 rounded-full bg-[#0b0b0b] px-2 shadow-[0_18px_50px_-12px_rgba(0,0,0,0.45)]"
      >
        {/* Mark */}
        <Link
          to="/"
          aria-label="RewampUI home"
          className="mr-1 flex h-10 items-center rounded-full bg-white/10 px-3.5 text-[14px] font-black lowercase tracking-[-0.04em] text-white"
        >
          rewampui
        </Link>

        {/* Desktop items */}
        <div className="hidden items-center md:flex">
          {LINKS.map((item) =>
            item.to ? (
              <Link key={item.label} to={item.to} className={itemCls}>
                {item.label}
              </Link>
            ) : (
              <a key={item.label} href={item.href} className={itemCls}>
                {item.label}
              </a>
            )
          )}
        </div>

        {/* Actions */}
        <a
          href={REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-1 hidden h-10 items-center rounded-full px-4 text-[13.5px] font-medium text-white/75 transition-colors hover:text-white sm:flex"
        >
          GitHub
        </a>
        <Link
          to="/components"
          className="flex h-10 items-center rounded-full bg-white px-4 text-[13.5px] font-bold text-[#0b0b0b] transition-colors hover:bg-[var(--g-ac-200)]"
        >
          Browse free
        </Link>

        {/* Mobile disclosure */}
        <button
          type="button"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((v) => !v)}
          className="ml-0.5 flex h-10 w-10 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white md:hidden"
        >
          {mobileOpen ? <X size={17} /> : <Menu size={17} />}
        </button>
      </nav>

      {/* Mobile sheet */}
      {mobileOpen ? (
        <div className="pointer-events-auto absolute top-16 left-4 right-4 rounded-2xl border border-black/5 bg-white p-2 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.25)] md:hidden">
          {LINKS.map((item) => (
            <PanelLink key={item.label} item={item} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default PillNav;

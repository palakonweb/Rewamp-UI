import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Coffee, Menu, X } from 'lucide-react';

import { COFFEE_URL, SPONSOR_URL, SPONSOR_PRICE_LABEL } from './galleryData';
import { GitHubStars } from './GitHubStars';

/* ═══════════════════════════════════════════════════════════════════
   Floating pill nav - a single black capsule centred over the hero.

   It carried the valley's night dither for a while. Black is what it
   is now: the bar sits directly over the headline and its pill, and
   two dithered surfaces that close together competed - the one with
   a word in it should win. The dither still answers the pointer on
   the capsule's own button.

   Flat, four items, no dropdowns: the page is now five bands, and a
   menu that opens a panel to list them would be more navigation than
   there is page. On small screens the capsule collapses to the mark
   plus a disclosure button.
   ═══════════════════════════════════════════════════════════════════ */

const LINKS = [
  { label: 'Gallery', href: '#gallery', hint: 'Six, running live' },
  { label: 'Components', to: '/components', hint: 'The whole archive' },
  { label: 'Docs', to: '/components/documentation', hint: 'Install and usage' },
  /* The sponsor band is not on this page: the link goes to /sponsor,
     which is the whole offer written out. Never to the checkout. */
  { label: 'Sponsor', to: SPONSOR_URL, hint: `Back the archive - ${SPONSOR_PRICE_LABEL}` },
];

/* The small way to chip in, and the only item in the bar that leaves
   the site. On the capsule it is the cup alone, next to the star pill;
   in the mobile sheet it is spelled out with the rest, since there is
   room for words there and an unlabelled glyph in a list is a riddle. */
const COFFEE = {
  label: 'Buy me a coffee',
  href: COFFEE_URL,
  hint: 'One-off, no placement',
  external: true,
};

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
    <a
      href={item.href}
      className={cls}
      {...(item.external ? { target: '_blank', rel: 'noopener noreferrer' } : null)}
    >
      {inner}
    </a>
  );
}

export function PillNav() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const itemCls =
    'relative z-10 rounded-full px-3.5 py-2 text-[13.5px] font-semibold text-white/85 transition-colors hover:text-white';

  return (
    <div className="pointer-events-none absolute inset-x-0 top-5 z-50 flex justify-center px-4 md:top-7">
      <nav
        aria-label="Primary"
        className="g-nav-skin pointer-events-auto flex h-14 max-w-full items-center gap-1 rounded-full px-2"
      >
        {/* Mark: the butterfly and the name. The capsule is black, so
            the white cut of the mark is the one that belongs on it -
            public/logos/White-Butterfly.svg. It is decorative here;
            the link already names itself for a screen reader. */}
        <Link
          to="/"
          aria-label="RewampUI home"
          className="relative z-10 mr-1 flex h-10 items-center gap-1.5 rounded-full bg-white/15 pl-2.5 pr-3.5 text-[14px] font-black lowercase tracking-[-0.04em] text-white"
        >
          <img
            src="/logos/White-Butterfly.svg"
            alt=""
            aria-hidden="true"
            width={20}
            height={20}
            className="h-5 w-5 shrink-0"
          />
          rewampui
        </Link>

        {/* Desktop items */}
        <div className="relative z-10 hidden items-center md:flex">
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

        {/* Actions. The GitHub link is the star pill now: same
            destination, and it says how the repository is doing
            rather than just naming it. */}
        <div className="relative z-10 ml-1 hidden sm:flex sm:items-center sm:gap-1">
          <GitHubStars />
          <a
            href={COFFEE.href}
            target="_blank"
            rel="noopener noreferrer"
            className="g-coffee g-spark"
            aria-label={COFFEE.label}
            title={COFFEE.label}
          >
            <Coffee size={17} strokeWidth={2} aria-hidden="true" />
          </a>
        </div>
        <Link
          to="/components"
          className="g-spark g-spark--dark relative z-10 flex h-10 items-center rounded-full bg-white px-4 text-[13.5px] font-bold text-[var(--g-ink)]"
        >
          Browse free
        </Link>

        {/* Mobile disclosure */}
        <button
          type="button"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((v) => !v)}
          className="relative z-10 ml-0.5 flex h-10 w-10 items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/10 hover:text-white md:hidden"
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
          {/* Only where the capsule's own cup is not showing: the pill
              appears at sm, the sheet stays until md, and between the
              two the same link should not be offered twice. */}
          <div className="sm:hidden">
            <PanelLink item={COFFEE} />
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default PillNav;

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Menu, X } from 'lucide-react';

import { CATEGORY_INDEX, COMPONENT_COUNT, REPO_URL } from './galleryData';

/* ═══════════════════════════════════════════════════════════════════
   Floating pill nav - a single dark capsule centred over the hero.

   The two menu items with chevrons open a plain panel on hover (and
   on focus, so the keyboard reaches them); everything else is a
   direct link. On small screens the capsule collapses to the mark
   plus a disclosure button, since six items will not fit.
   ═══════════════════════════════════════════════════════════════════ */

const PRODUCT_LINKS = [
  { label: 'All components', to: '/components', hint: `${COMPONENT_COUNT} of them` },
  { label: 'Documentation', to: '/components/documentation', hint: 'Install and usage' },
  { label: 'The index', href: '#index', hint: 'Everything, listed' },
];

function Dropdown({ label, children }) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1 rounded-full px-3 py-2 text-[13.5px] font-medium text-white/80 transition-colors hover:text-white"
      >
        {label}
        <ChevronDown size={13} className={open ? 'rotate-180 transition-transform' : 'transition-transform'} />
      </button>

      {open ? (
        <div className="absolute left-1/2 top-full z-10 w-60 -translate-x-1/2 pt-3">
          <div className="overflow-hidden rounded-2xl border border-black/5 bg-white p-1.5 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.25)]">
            {children}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function PanelLink({ item }) {
  const inner = (
    <>
      <span className="block text-[13.5px] font-bold text-[var(--g-ink)]">{item.label}</span>
      <span className="mt-0.5 block text-[12px] text-[var(--g-ink-3)]">{item.hint}</span>
    </>
  );
  const cls = 'block rounded-xl px-3 py-2.5 transition-colors hover:bg-[var(--g-bg-2)]';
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

  return (
    <div className="pointer-events-none absolute inset-x-0 top-5 z-50 flex justify-center px-4 md:top-7">
      <nav
        aria-label="Primary"
        className="pointer-events-auto flex h-14 max-w-full items-center gap-1 rounded-full bg-[#0b0b0b] pl-2 pr-2 shadow-[0_18px_50px_-12px_rgba(0,0,0,0.45)]"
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
          <Dropdown label="Components">
            {PRODUCT_LINKS.map((item) => (
              <PanelLink key={item.label} item={item} />
            ))}
          </Dropdown>

          <Dropdown label="Categories">
            {CATEGORY_INDEX.slice(0, 6).map((cat) => (
              <PanelLink
                key={cat.id}
                item={{ label: cat.label, href: `#${cat.anchor}`, hint: `${cat.count} components` }}
              />
            ))}
          </Dropdown>

          <a
            href="#use-cases"
            className="rounded-full px-3 py-2 text-[13.5px] font-medium text-white/80 transition-colors hover:text-white"
          >
            Use cases
          </a>
          <a
            href="#sponsors"
            className="rounded-full px-3 py-2 text-[13.5px] font-medium text-white/80 transition-colors hover:text-white"
          >
            Sponsor
          </a>
        </div>

        {/* Actions */}
        <a
          href={REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-1 hidden h-10 items-center rounded-full px-4 text-[13.5px] font-medium text-white/80 transition-colors hover:text-white sm:flex"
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
          {[
            ...PRODUCT_LINKS,
            { label: 'Use cases', href: '#use-cases', hint: 'What it is for' },
            { label: 'Sponsor', href: '#sponsors', hint: 'Six open slots' },
          ].map((item) => (
            <PanelLink key={item.label} item={item} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default PillNav;

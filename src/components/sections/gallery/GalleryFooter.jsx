import React from 'react';
import { Link } from 'react-router-dom';

import { CATEGORY_INDEX, GITHUB_USER_URL, REPO_URL, STACK, X_URL } from './galleryData';

const SOCIALS = [
  { label: 'GitHub', href: REPO_URL },
  { label: 'X', href: X_URL },
  { label: 'Profile', href: GITHUB_USER_URL },
];

/* ═══════════════════════════════════════════════════════════════════
   Footer - hairline columns, mono headings, legal row.
   ═══════════════════════════════════════════════════════════════════ */

const COLUMNS = [
  {
    title: 'Docs',
    links: [
      { label: 'All components', to: '/components' },
      { label: 'Documentation', to: '/components/documentation' },
      { label: 'Gallery', href: '#gallery' },
      { label: 'Use cases', href: '#use-cases' },
    ],
  },
  {
    /* Six of the ten categories, each opening the catalogue: the
       landing page carries no category index of its own. */
    title: 'Components',
    links: CATEGORY_INDEX.slice(0, 6).map((c) => ({ label: c.name, to: '/components' })),
  },
  {
    title: 'Project',
    links: [
      { label: 'GitHub repository', href: REPO_URL },
      { label: 'Sponsor', href: '#sponsors' },
      { label: 'Request a component', href: `${REPO_URL}/issues/new` },
      { label: 'X / Twitter', href: X_URL },
    ],
  },
];

function FooterLink({ link }) {
  const cls =
    'text-[14px] font-medium text-[var(--g-ink-2)] transition-colors hover:text-[var(--g-ink)] hover:underline decoration-[var(--g-ac-400)] underline-offset-[3px]';
  if (link.to) {
    return (
      <Link to={link.to} className={cls}>
        {link.label}
      </Link>
    );
  }
  const external = link.href.startsWith('http');
  return (
    <a
      href={link.href}
      className={cls}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {link.label}
    </a>
  );
}

export function GalleryFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-[var(--g-line)] bg-[var(--g-bg-2)]">
      <div className="relative z-10 mx-auto w-full max-w-[1680px] px-4 py-16 sm:px-8 xl:px-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[minmax(0,1.2fr)_repeat(3,minmax(0,1fr))] md:gap-8">
          {/* Brand block */}
          <div>
            <span className="g-wordmark text-[26px]">
              rewampui<sup>©</sup>
            </span>
            <p className="mt-4 max-w-[34ch] text-[14px] text-[var(--g-ink-2)]">
              A free, open-source library of animated React components.
            </p>
            <Link to="/components" className="g-btn g-btn-sm mt-6">
              Explore components
            </Link>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="g-label mb-4">{col.title}</h3>
              <ul className="flex flex-col gap-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <FooterLink link={link} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Socials */}
        <div className="mt-12 flex flex-wrap items-center gap-2">
          {SOCIALS.map((social) => (
            <a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center rounded-full border border-[var(--g-line-2)] bg-white px-4 text-[13px] font-bold text-[var(--g-ink)] transition-colors hover:border-[var(--g-ac-400)] hover:text-[var(--g-ac-700)]"
            >
              {social.label}
            </a>
          ))}
        </div>

        {/* Legal row */}
        <div className="mt-14 flex flex-col gap-3 border-t border-[var(--g-line)] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="g-meta">
              © {new Date().getFullYear()} RewampUI · MIT licensed · Built by Palak
            </p>
            {/* The stack as one line, where the reference puts it -
                a whole band for six dependency names was too much
                page for too little information. */}
            <p className="g-meta mt-1 text-[var(--g-ink-4)]">{STACK.join(' · ')}</p>
          </div>
          <p className="g-meta max-w-[46ch] text-[var(--g-ink-4)]">
            Inspired by the creative work of the front-end community.
          </p>
        </div>
      </div>

      {/* Watermark: the wordmark set huge along the bottom edge and
          clipped by it, as in the reference. Decorative only. */}
      <span
        aria-hidden
        className="g-watermark pointer-events-none absolute inset-x-0 -bottom-[0.22em] select-none text-center"
      >
        rewampui
      </span>
    </footer>
  );
}

export default GalleryFooter;

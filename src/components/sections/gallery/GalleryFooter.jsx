import React from 'react';
import { Link } from 'react-router-dom';

import { REPO_URL, X_URL } from './galleryData';

/* ═══════════════════════════════════════════════════════════════════
   Footer - the wordmark at display size, and one legal row.

   Built to the supplied reference: the mark fills the width, set in
   a vertical gradient that fades from grey at the cap height to
   nothing at the baseline, with a single small row beneath it -
   copyright on the left, a few links on the right.

   The three link columns that used to be here are gone with it. The
   reference's footer carries no navigation at all; keeping the
   handful of links in the legal row is the one departure, because a
   page with no exit at the bottom is a worse page, and these are the
   only four destinations this site actually has.
   ═══════════════════════════════════════════════════════════════════ */

const LINKS = [
  { label: 'Components', to: '/components' },
  { label: 'Documentation', to: '/components/documentation' },
  { label: 'Sponsor', href: '#sponsors' },
  { label: 'GitHub', href: REPO_URL },
  { label: 'X', href: X_URL },
];

function FooterLink({ link }) {
  const cls = 'g-foot-link';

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
    <footer className="g-foot">
      {/* The mark. Decorative at this size - the name is already in
          the copyright line underneath - so it is hidden from the
          accessibility tree rather than read out as a heading. */}
      <div className="g-foot-mark" aria-hidden="true">
        <span>rewampui</span>
      </div>

      <div className="g-foot-bar">
        <p className="g-foot-legal">
          © {new Date().getFullYear()} RewampUI. MIT licensed. Independently built by Palak.
        </p>

        <nav className="g-foot-links" aria-label="Footer">
          {LINKS.map((link) => (
            <FooterLink key={link.label} link={link} />
          ))}
        </nav>
      </div>
    </footer>
  );
}

export default GalleryFooter;

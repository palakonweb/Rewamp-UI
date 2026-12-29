import React, { useEffect, useRef } from 'react';

import '../styles/gallery.css';

import { GalleryHero } from '../components/landing/GalleryHero';
import { ComponentBento } from '../components/landing/ComponentBento';
import { Faq } from '../components/landing/Faq';
import { DitherFooter } from '../components/landing/DitherFooter';
import { usePixelButtons } from '../components/landing/pixelButtons';
import { useLightTheme } from '../lib/siteTheme';
import { applyMeta, homeMeta } from '../lib/pageMeta';
import { COMPONENT_COUNT } from '../components/landing/galleryData';

/* ═══════════════════════════════════════════════════════════════════
   Landing page - two bands, the FAQ and the footer.

     hero         pill nav, the statement, one action - Pill Hover,
                  taken from the library itself
     bento        nine components running live on one grid, and the
                  way through to the rest
     faq          eight short answers to what people search for -
                  free?, commercial?, npm or copy-paste?, Next.js? -
                  mirrored into index.html as FAQPage JSON-LD

   The bands carry no grey halftone of their own. What ties them to
   the footer is colour: the valley's inks at a wash in the cards,
   the actions, and the same dither at
   full strength on the nav capsule and the headline's pill.
     footer       a dithered valley with the wordmark behind its ridge,
                  over one legal row

   There used to be a filtered masonry wall above the bento. Two
   grids on one page were making the same argument twice, and the
   wall's filter rail was a catalogue growing inside a landing page.
   The bento is the invitation; /components is the catalogue.

   Testimonials are off the page for now (Dec 2026, owner's call).
   Testimonials.jsx, its data in galleryData.js and its styles all
   stay, so bringing the band back is one import and one line, between
   the bento and the FAQ.

   The page is held to very little prose. A benefits grid, a
   how-it-works and a tech-stack band were all built here and then
   cut: a library whose landing page
   is a wall of live components does not need paragraphs explaining
   that the components are good. The work is the argument. The FAQ
   came back (Dec 2026) for a different reason: search and answer
   engines quote it, and it is the one band written for them. It is
   collapsed by default, so to a visitor it is eight lines.

   Everything under the hero arrives with one quiet fade-up
   (galleryBits' Reveal).

   The marketing funnel this page used to carry (a filtered works
   wall, a why-us four-up, three feature rows, a pricing-shaped
   "ways to get it", a name marquee and a full category index) is
   gone: the wall shows the work, and /components is the catalogue.
   Everything under the hero arrives with one quiet fade-up
   (galleryBits' Reveal) so the scroll stays smooth rather than
   eventful.

   The .rw-gallery class scopes this page's tokens (light mode, baby
   blue accent, Satoshi) - see src/styles/gallery.css for why those
   differ from the project-wide monochrome tokens. The rest of the
   app, including /components, is untouched by it.
   ═══════════════════════════════════════════════════════════════════ */
export function LandingPage() {
  /* Light on <html> too, not only in the page's own tokens: the live
     demos in the bento read the theme off the root. See siteTheme.js. */
  useLightTheme();
  const page = useRef(null);
  usePixelButtons(page);
  useEffect(() => applyMeta(homeMeta(COMPONENT_COUNT)), []);

  return (
    <div ref={page} className="rw-gallery min-h-dvh">
      <main>
        <GalleryHero />
        <ComponentBento />
        <Faq />
      </main>
      <DitherFooter />
    </div>
  );
}

export default LandingPage;

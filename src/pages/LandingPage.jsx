import React from 'react';

import '../styles/gallery.css';

import { GalleryHero } from '../components/sections/gallery/GalleryHero';
import { ComponentBento } from '../components/sections/gallery/ComponentBento';
import { Testimonials } from '../components/sections/gallery/Testimonials';
import { DitherFooter } from '../components/sections/gallery/DitherFooter';

/* ═══════════════════════════════════════════════════════════════════
   Landing page - three bands and the footer.

     hero         pill nav, the statement, one action - Pill Hover,
                  taken from the library itself
     bento        six components running live on one grid, and the
                  way through to the rest
     testimonials an empty wall of open slots, and honest about it

   The bands carry no grey halftone of their own. What ties them to
   the footer is colour: the valley's inks at a wash in the cards,
   the actions and the testimonial slots, and the same dither at
   full strength on the nav capsule and the headline's pill.
     footer       a dithered valley with the wordmark behind its ridge,
                  over one legal row

   There used to be a filtered masonry wall above the bento. Two
   grids on one page were making the same argument twice, and the
   wall's filter rail was a catalogue growing inside a landing page.
   The bento is the invitation; /components is the catalogue.

   The sponsor band and the dark closing block are not in this order
   and are no longer mounted. Both components still exist untouched -
   SponsorSlots.jsx and ClosingBanner.jsx - so either is one import
   and one line away from coming back.

   The page is held to roughly two hundred words of prose, total. A
   benefits grid, a how-it-works, a tech-stack band and a ten-question
   FAQ were all built here and then cut: a library whose landing page
   is a wall of live components does not need paragraphs explaining
   that the components are good. The work is the argument. What
   survived is the shortest line each band can be read by.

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
  return (
    <div className="rw-gallery min-h-dvh">
      <main>
        <GalleryHero />
        <ComponentBento />
        <Testimonials />
      </main>
      <DitherFooter />
    </div>
  );
}

export default LandingPage;

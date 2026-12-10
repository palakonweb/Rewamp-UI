import React from 'react';

import '../styles/gallery.css';

import { GalleryHero } from '../components/sections/gallery/GalleryHero';
import { GalleryWall } from '../components/sections/gallery/GalleryWall';
import { UseCaseBento } from '../components/sections/gallery/UseCaseBento';
import { SponsorSlots } from '../components/sections/gallery/SponsorSlots';
import { ClosingBanner } from '../components/sections/gallery/ClosingBanner';
import { GalleryFooter } from '../components/sections/gallery/GalleryFooter';

/* ═══════════════════════════════════════════════════════════════════
   Landing page - five bands and nothing else.

     hero       pill nav, the statement, two actions
     wall       the components gallery, running live, rising where the
                browser mock used to sit and dissolving into the page
     use cases  four jobs as a bento grid, each tile mounting the real
                component that does the job
     sponsors   six open slots on graph paper
     closing    the one dark block, two actions
     footer     three columns of real links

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
        <GalleryWall />
        <UseCaseBento />
        <SponsorSlots />
        <ClosingBanner />
      </main>
      <GalleryFooter />
    </div>
  );
}

export default LandingPage;

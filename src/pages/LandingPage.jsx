import React from 'react';

import '../styles/gallery.css';

import { GalleryHero } from '../components/sections/gallery/GalleryHero';
import { GalleryWall } from '../components/sections/gallery/GalleryWall';
import { UseCaseRows } from '../components/sections/gallery/UseCaseRows';
import { SponsorSlots } from '../components/sections/gallery/SponsorSlots';
import { ClosingBanner } from '../components/sections/gallery/ClosingBanner';
import { GalleryFooter } from '../components/sections/gallery/GalleryFooter';

/* ═══════════════════════════════════════════════════════════════════
   Landing page - five bands and nothing else.

     hero       floating pill nav, badge, one statement, one action
     wall       the components gallery, rising where the browser mock
                used to sit and dissolving into the page at its
                bottom edge
     use cases  four jobs as hairline rows - the page's only prose
     sponsors   six open slots + the actual stack
     closing    the one dark block, two actions, the install line
     footer     hairline columns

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
        <UseCaseRows />
        <SponsorSlots />
        <ClosingBanner />
      </main>
      <GalleryFooter />
    </div>
  );
}

export default LandingPage;

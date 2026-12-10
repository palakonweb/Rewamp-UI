import React from 'react';

import '../styles/gallery.css';

import { GalleryHero } from '../components/sections/gallery/GalleryHero';
import { WorksGrid } from '../components/sections/gallery/WorksGrid';
import { WhyRewamp } from '../components/sections/gallery/WhyRewamp';
import { FeatureRows } from '../components/sections/gallery/FeatureRows';
import { WaysToGet } from '../components/sections/gallery/WaysToGet';
import { ComponentMarquee } from '../components/sections/gallery/ComponentMarquee';
import { TopicsIndex } from '../components/sections/gallery/TopicsIndex';
import { UseCaseRows } from '../components/sections/gallery/UseCaseRows';
import { SponsorSlots } from '../components/sections/gallery/SponsorSlots';
import { ClosingBanner } from '../components/sections/gallery/ClosingBanner';
import { GalleryFooter } from '../components/sections/gallery/GalleryFooter';

/* ═══════════════════════════════════════════════════════════════════
   Landing page - a curated archive, reconstructed from memorabl.es
   (captured 2026-12-10 at 1512px): centred wordmark, one giant
   statement, pill actions, a pill filter rail and a borderless
   masonry wall of real work instead of a marketing funnel.

     hero         floating pill nav, badge, bubble headline,
                  one action, and a browser mock with a live demo
     works        filter rail + masonry of 20 live components
     why          split header + four-up, card 01 running live
     features     three alternating rows, each with its component
     ways to get  three honest columns in a pricing layout
     marquee      two drifting rows of every component name
     index        every category and component, with counts
     use cases    four jobs, each pointing at real components
     sponsors     six open slots + the actual stack
     closing      accent banner + install line
     footer       hairline columns

   The .rw-gallery class scopes this page's tokens (light mode, baby
   blue accent, Satoshi) - see src/styles/gallery.css for why those
   differ from the project-wide monochrome tokens. The rest of the
   app, including /components, is untouched by it.

   The previous hero (components/sections/Hero.jsx + HeroCardStage, and
   SiteFooter) is still in the repo but no longer routed.
   ═══════════════════════════════════════════════════════════════════ */
export function LandingPage() {
  return (
    <div className="rw-gallery min-h-dvh">
      <main>
        <GalleryHero />
        <WorksGrid />
        <WhyRewamp />
        <FeatureRows />
        <WaysToGet />
        <ComponentMarquee />
        <TopicsIndex />
        <UseCaseRows />
        <SponsorSlots />
        <ClosingBanner />
      </main>
      <GalleryFooter />
    </div>
  );
}

export default LandingPage;

/* An entry point, not a module: nothing imports these components, so
   fast refresh has nothing to preserve across an edit. */
/* eslint-disable react-refresh/only-export-components */
import React, { Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';

import '../index.css';
import '../styles/gallery.css';

import { categories, findComponentBySlug } from '../components/docsRegistry';
import { BENTO } from '../components/landing/galleryData';

/* ═══════════════════════════════════════════════════════════════════
   The capture stage - dev only, loaded by /capture.html.

   scripts/record-clips.mjs opens this page once per clip and films
   it. Two stages, matching the two places clips are shown:

     ?stage=bento    the landing page's bento recess, at card size, in
                     light (the landing is locked light). ?fit= scales
                     a demo drawn at a fixed pixel size, as the card's
                     FIT table used to.
     ?stage=gallery  a /components gallery tile: the showcase at the
                     tile's 680x425 stage, shrunk only if it reaches
                     past it, in ?theme=light or dark, on the tile's
                     own recess grey.

   Neither stage draws the recess's inset shadow: the card paints it
   over the video, so it is never baked in twice.

   ?list makes the page publish the slugs to film instead (the
   recorder runs in Node and cannot import the registry's lazy JSX).

   A headless browser has no visible pointer, so the stage draws one -
   a plain arrow that follows the recorder's pointer and dips when it
   presses - or the clip would show things reacting to nothing. Links
   are disarmed, so a click in a choreography cannot navigate away
   mid-take.
   ═══════════════════════════════════════════════════════════════════ */

const params = new URLSearchParams(window.location.search);
const slug = params.get('slug');
const stage = params.get('stage') === 'gallery' ? 'gallery' : 'bento';
const theme = stage === 'gallery' && params.get('theme') === 'dark' ? 'dark' : 'light';
const fit = Number(params.get('fit')) || null;
/* The recorder films at device pixels by zooming the stage, since a
   headless screencast ignores the device scale: the viewport is the
   video's size, and the component lays out at card size inside it. */
const zoom = Number(params.get('zoom')) || 1;
const found = slug ? findComponentBySlug(slug) : null;

/** The gallery tile's stage, mirrored from ComponentGallery.jsx. */
const TILE = { w: 680, h: 425 };
/** The gallery tile's recess, light and dark, from ComponentGallery.jsx. */
const TILE_BG = { light: '#F5F5F5', dark: '#0F0F0F' };

if (params.has('list')) {
  window.__slugs = {
    bento: BENTO.map((b) => b.slug),
    gallery: categories.flatMap((c) => c.components.map((x) => x.slug)),
  };
}

document.documentElement.setAttribute('data-theme', theme);
document.documentElement.classList.toggle('dark', theme === 'dark');

document.addEventListener(
  'click',
  (e) => {
    if (e.target.closest?.('a[href]')) e.preventDefault();
  },
  true
);
window.open = () => null;

function Ready() {
  useEffect(() => {
    // Two frames after the demo's own first commit, so its mount
    // effects (canvas sizing, measured layouts) have run.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        window.__captureReady = true;
      })
    );
  }, []);
  return null;
}

function Cursor() {
  const [at, setAt] = useState(null);
  const [down, setDown] = useState(false);

  useEffect(() => {
    const move = (e) => setAt({ x: e.clientX, y: e.clientY });
    const press = () => setDown(true);
    const release = () => setDown(false);
    window.addEventListener('pointermove', move, true);
    window.addEventListener('pointerdown', press, true);
    window.addEventListener('pointerup', release, true);
    return () => {
      window.removeEventListener('pointermove', move, true);
      window.removeEventListener('pointerdown', press, true);
      window.removeEventListener('pointerup', release, true);
    };
  }, []);

  if (!at) return null;
  return (
    <svg
      aria-hidden="true"
      width={22 * zoom}
      height={22 * zoom}
      viewBox="0 0 22 22"
      style={{
        position: 'fixed',
        left: at.x - 3 * zoom,
        top: at.y - 2 * zoom,
        zIndex: 2147483647,
        pointerEvents: 'none',
        transform: `scale(${down ? 0.86 : 1})`,
        transformOrigin: `${3 * zoom}px ${2 * zoom}px`,
        transition: 'transform 120ms ease',
        filter: 'drop-shadow(0 1px 1.5px rgb(0 0 0 / 0.35))',
      }}
    >
      {/* Black arrow, white keyline: reads on light and dark demos. */}
      <path
        d="M3 2 L3 18.5 L7.4 14.4 L10.3 20.6 L13.1 19.3 L10.3 13.3 L16.4 13.1 Z"
        fill="#0a0a0a"
        stroke="#ffffff"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BentoStage({ Demo }) {
  return (
    <div className="rw-gallery cap-bento" style={{ position: 'fixed', inset: 0, background: 'var(--g-bg-2)' }}>
      {/* The card draws the recess's shadow over the clip (.g-cb-view::after);
          filming it here too would put it in twice. */}
      <style>{'.cap-bento .g-cb-view::after{display:none}'}</style>
      <div
        className="g-cb-view prompt-embed preserve-bg"
        data-fit={fit ? '' : undefined}
        style={{
          ...(fit ? { '--cb-fit': fit } : null),
          width: '100%',
          height: '100%',
          aspectRatio: 'auto',
          borderRadius: 0,
          boxShadow: 'none',
        }}
      >
        <Suspense fallback={null}>
          <Demo />
          <Ready />
        </Suspense>
      </div>
    </div>
  );
}

/* The tile's fit, as ComponentGallery.jsx measures it: the stage is
   680x425, and a showcase that reaches past it is shrunk until it
   does not. Here the viewport is the stage, so the scale is 1 unless
   the showcase overflows. */
function GalleryStage({ Demo }) {
  const boxRef = useRef(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return undefined;
    const fitNow = () => {
      let width = TILE.w;
      let height = TILE.h;
      const walk = (el, depth) => {
        for (const child of el.children) {
          width = Math.max(width, child.offsetWidth || 0);
          height = Math.max(height, child.offsetHeight || 0);
          if (depth > 0) walk(child, depth - 1);
        }
      };
      walk(box, 2);
      setScale(Math.min(TILE.w / width, TILE.h / height));
    };
    const watch = new MutationObserver(() => requestAnimationFrame(fitNow));
    watch.observe(box, { childList: true });
    fitNow();
    return () => watch.disconnect();
  }, []);

  return (
    <div
      className="cap-gallery"
      style={{ position: 'fixed', inset: 0, overflow: 'hidden', background: TILE_BG[theme] }}
    >
      {/* The tile hides .blur-3xl glows; so does the stage. */}
      <style>{'.cap-gallery .blur-3xl{display:none}'}</style>
      <div
        ref={boxRef}
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: TILE.w,
          height: TILE.h,
          transform: `translate(-50%, -50%) scale(${scale})`,
          transformOrigin: 'center',
        }}
      >
        <Suspense fallback={null}>
          <Demo />
          <Ready />
        </Suspense>
      </div>
    </div>
  );
}

function Stage() {
  if (params.has('list')) return null;
  if (!found) return <p style={{ padding: 24 }}>Unknown slug: {String(slug)}</p>;
  const Demo = found.entry.Component;

  /* The cursor stays outside the zoom: pointer events arrive in
     viewport pixels, and it scales itself instead. */
  return (
    <>
      <div style={{ zoom }}>
        {stage === 'gallery' ? <GalleryStage Demo={Demo} /> : <BentoStage Demo={Demo} />}
      </div>
      <Cursor />
    </>
  );
}

createRoot(document.getElementById('root')).render(<Stage />);

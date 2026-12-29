import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';

/**
 * Liquid glass: one material for any floating surface - a nav pill, a
 * reading pill, a toolbar.
 *
 * The bend is an SVG displacement map, run three times at slightly
 * different strengths and recombined one channel each, so the rim carries
 * the faint colour fringe real glass has. Over it sit a thin white rim
 * light and a soft shadow; the middle of the pane is left clear, which is
 * what makes it read as glass rather than as frosting.
 *
 * Only Chromium can bend a backdrop through a filter. Everywhere else the
 * same surface falls back to a light blur and keeps its rim and its
 * shadow, which is why the fallback is not an afterthought: it is what
 * Safari and Firefox users actually see.
 */

export const refracts =
  typeof navigator !== 'undefined' &&
  /Chrome\/|Chromium\/|Edg\//.test(navigator.userAgent) &&
  !/Firefox\//.test(navigator.userAgent);

export interface GlassOptions {
  /** How far in from the edge the bend reaches, in CSS pixels. */
  rim?: number;
  /** How hard that edge pulls the page behind it. */
  scale?: number;
  /** How far the red and blue channels part at the rim, as a share of scale. */
  spread?: number;
  /** A breath of colour, so the pane is not pure window. Any CSS colour. */
  tint?: string;
  /** Which page the pane floats over. Dark takes a quieter rim and sheen. */
  mode?: 'light' | 'dark';
}

/**
 * The displacement map. Red moves the backdrop sideways, blue moves it up
 * and down, and 128 in a channel means "leave it where it is". Both axes,
 * on all four sides: the classic bevel of a pane of glass.
 */
function glassMap(w: number, h: number, rim: number) {
  const rx = Math.min(0.5, rim / Math.max(1, w));
  const ry = Math.min(0.5, rim / Math.max(1, h));
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">` +
    `<defs>` +
    `<linearGradient id="r" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="rgb(255,0,0)"/><stop offset="${rx}" stop-color="rgb(128,0,0)"/><stop offset="${1 - rx}" stop-color="rgb(128,0,0)"/><stop offset="1" stop-color="rgb(0,0,0)"/></linearGradient>` +
    `<linearGradient id="b" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="rgb(0,0,255)"/><stop offset="${ry}" stop-color="rgb(0,0,128)"/><stop offset="${1 - ry}" stop-color="rgb(0,0,128)"/><stop offset="1" stop-color="rgb(0,0,0)"/></linearGradient>` +
    `</defs>` +
    `<rect width="${w}" height="${h}" fill="rgb(0,0,0)"/>` +
    `<rect width="${w}" height="${h}" fill="url(#r)" style="mix-blend-mode:screen"/>` +
    `<rect width="${w}" height="${h}" fill="url(#b)" style="mix-blend-mode:screen"/>` +
    `</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Measures an element, and hands back the filter to render beside it, the
 * style that makes it glass, and the sheen to lay over it.
 */
export function useLiquidGlass({
  rim = 16,
  scale = 64,
  spread = 0.07,
  tint = 'rgb(255 255 255 / 0.12)',
  mode = 'light',
}: GlassOptions = {}) {
  const id = useId().replace(/:/g, '');
  const ref = useRef<HTMLElement>(null);
  const [size, setSize] = useState({ w: 120, h: 44 });

  /* The map is drawn at the pane's own size, so it has to be remeasured
     whenever the pane changes shape - a nav that grows a item, a pill whose
     label gets longer. */
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      if (r.width && r.height) setSize({ w: Math.round(r.width), h: Math.round(r.height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const only = (channel: 'r' | 'g' | 'b') =>
    ({
      r: '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0',
      g: '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0',
      b: '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0',
    })[channel];

  const filter = refracts ? (
    <svg aria-hidden width="0" height="0" className="absolute">
      <filter
        id={`liquid-${id}`}
        x="0" y="0" width={size.w} height={size.h}
        filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse"
        colorInterpolationFilters="sRGB"
      >
        <feImage
          href={glassMap(size.w, size.h, rim)}
          x="0" y="0" width={size.w} height={size.h}
          preserveAspectRatio="none"
          result="map"
        />
        {/* One pass per channel: the edge parts them, the middle keeps them together. */}
        <feDisplacementMap in="SourceGraphic" in2="map" scale={scale * (1 - spread)} xChannelSelector="R" yChannelSelector="B" result="redPass" />
        <feColorMatrix in="redPass" type="matrix" values={only('r')} result="red" />
        <feDisplacementMap in="SourceGraphic" in2="map" scale={scale} xChannelSelector="R" yChannelSelector="B" result="greenPass" />
        <feColorMatrix in="greenPass" type="matrix" values={only('g')} result="green" />
        <feDisplacementMap in="SourceGraphic" in2="map" scale={scale * (1 + spread)} xChannelSelector="R" yChannelSelector="B" result="bluePass" />
        <feColorMatrix in="bluePass" type="matrix" values={only('b')} result="blue" />
        <feBlend in="red" in2="green" mode="screen" result="redGreen" />
        <feBlend in="redGreen" in2="blue" mode="screen" result="split" />
        <feGaussianBlur in="split" stdDeviation="0.4" />
      </filter>
    </svg>
  ) : null;

  /* White light at full strength on a dark page draws a hard chrome outline
     round the pane; it wants about a third of it. */
  const dark = mode === 'dark';
  const lit = (alpha: number) => `rgb(255 255 255 / ${dark ? +(alpha * 0.34).toFixed(3) : alpha})`;

  const style: CSSProperties = {
    background: tint,
    WebkitBackdropFilter: 'blur(6px) saturate(1.4)',
    backdropFilter: refracts
      ? `url(#liquid-${id}) saturate(1.22) brightness(1.03)`
      : 'blur(8px) saturate(1.5)',
    boxShadow: [
      `inset 0 0 0 1px ${lit(0.55)}`,
      `inset 0 1.5px 1.5px -0.5px ${lit(0.75)}`,
      `inset 0 -1.5px 2px -0.5px ${lit(0.35)}`,
      `inset 0 0 14px -3px ${lit(0.45)}`,
      '0 0 0 0.5px rgb(0 0 0 / 0.09)',
      '0 12px 28px -14px rgb(0 0 0 / 0.45)',
    ].join(', '),
  };

  /** The light gathering along the top of the rim. */
  const sheen = (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 rounded-[inherit]"
      style={{
        background:
          `linear-gradient(180deg, ${lit(0.38)}, ${lit(0.06)} 26%, transparent 55%, ${lit(0.16)})`,
      }}
    />
  );

  return { ref, filter, style, sheen };
}

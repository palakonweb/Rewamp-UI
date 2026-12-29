import React, { useEffect, useRef } from 'react';

/* ═══════════════════════════════════════════════════════════════════
   DitherSurface - the footer's dither, as a skin for a small thing.

   The footer reduces a painting to sixteen inks with an ordered
   Bayer threshold. This does the same to a slow-moving gradient, on
   a canvas sized to whatever it is dropped into: the nav capsule,
   the pill around a word. The surface is the page's one shared
   colour effect at three scales - a valley, a bar, a word.

     ramp      which inks, in which order, dark to light; the field
               walks along it, so the surface stays inside a chosen
               part of the palette and its contrast is known
     field     a drifting diagonal of two noise octaves, which is
               what keeps it alive without anything moving fast
     arrival   the cell resolves 8px to 1px once it is on screen, the
               way the footer's valley resolves as it rises
     pointer   the dither sharpens under the cursor and coarsens
               behind it, the footer's gesture at a small size

   Drawn at one buffer pixel per cell and scaled up with
   image-rendering: pixelated, so it costs the same on any screen.
   It is decorative: aria-hidden, no pointer events, paused when off
   screen or when the tab is hidden, and settled with no motion when
   the reader asks for reduced motion.
   ═══════════════════════════════════════════════════════════════════ */

export interface DitherSurfaceProps {
  /** Which hour of the footer's palette to read. */
  palette?: 'day' | 'dusk' | 'night';
  /** Ink indices (0-15), dark to light: the ramp the field walks. */
  ramp?: number[];
  /** Finest cell, in CSS px. */
  cell?: number;
  /** Where the field sits in the ramp on average, 0..1. */
  bias?: number;
  /** Drift speed. 0 holds a still frame. */
  speed?: number;
  /** Sharpen under the pointer. */
  reactive?: boolean;
  className?: string;
}

type RGB = [number, number, number];

const BAYER = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
];

function hash(x: number, y: number) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function noise(x: number, y: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy);
  const b = hash(ix + 1, iy);
  const c = hash(ix, iy + 1);
  const d = hash(ix + 1, iy + 1);
  return (a + (b - a) * ux) * (1 - uy) + (c + (d - c) * ux) * uy;
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

export function DitherSurface({
  palette = 'day',
  ramp = [0, 2, 4, 6, 9, 13, 14, 15],
  cell = 3,
  bias = 0.5,
  speed = 1,
  reactive = true,
  className = '',
}: DitherSurfaceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const key = ramp.join(',');

  useEffect(() => {
    const canvas = canvasRef.current;
    // The span clips the canvas; what it is dropped into is one further out.
    const host = canvas?.parentElement?.parentElement;
    if (!canvas || !host) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

    /* The ramp, resolved to real colours off the page's own tokens. */
    const inks = (getComputedStyle(host).getPropertyValue(`--g-dither-${palette}`).match(
      /#[0-9a-f]{6}/gi
    ) ?? []) as string[];
    if (inks.length < 16) return undefined;
    const steps: string[] = ramp.map((i) => inks[Math.min(15, Math.max(0, i))]);
    const last = steps.length - 1;

    let cols = 0;
    let rows = 0;
    let time = 0;
    let entered = 0;
    let frame = 0;
    let visible = false;

    const pointer = { x: -1e4, y: -1e4, in: false };

    function draw() {
      /* Resolution: chunky on arrival, then one pixel per cell. */
      const step = entered < 0.34 ? 8 : entered < 0.6 ? 4 : entered < 0.82 ? 2 : 1;

      for (let y = 0; y < rows; y += step) {
        for (let x = 0; x < cols; x += step) {
          const cx = x + step / 2;
          const cy = y + step / 2;

          /* Near the pointer the cell halves, so the surface sharpens
             under the cursor the way the valley does. */
          let sub = step;
          if (reactive && pointer.in && step === 1) {
            const dx = (cx - pointer.x) / 26;
            const dy = (cy - pointer.y) / 14;
            if (dx * dx + dy * dy < 1) sub = 1;
          }

          const b = BAYER[(y / step) & 7][(x / step) & 7] / 64;

          /* A diagonal that drifts, plus two octaves of noise, so the
             colour wanders along the ramp instead of banding. */
          const flow =
            0.5 +
            0.3 * Math.sin(cx / (cols * 0.34) + cy / 9 - time * 0.5) +
            0.26 * (noise(cx / 11 + time * 0.22, cy / 7) - 0.5) +
            0.3 * (noise(cx / 4 - time * 0.12, cy / 3.4) - 0.5);

          let v = clamp01(flow * 0.78 + bias - 0.39);

          if (reactive && pointer.in) {
            const dx = (cx - pointer.x) / 34;
            const dy = (cy - pointer.y) / 18;
            v = clamp01(v + 0.3 * Math.exp(-(dx * dx + dy * dy)));
          }

          /* Arrival: the dark end of the ramp fills first. */
          const arrive = entered * 1.5 - 0.5 * v - 0.2 * hash(cx, cy);
          const p = v * last * Math.min(1, Math.max(0.35, arrive));
          const i = Math.floor(p);
          ctx!.fillStyle = steps[Math.min(last, b < p - i ? i + 1 : i)];
          ctx!.fillRect(x, y, sub, sub);
        }
      }
    }

    function measure() {
      const rect = host!.getBoundingClientRect();
      // Whole cells that run a little past the edge, where the span clips
      // them. Fitting them to the box instead stretched every pixel.
      cols = Math.max(4, Math.ceil(rect.width / cell));
      rows = Math.max(4, Math.ceil(rect.height / cell));
      canvas!.width = cols;
      canvas!.height = rows;
      canvas!.style.width = `${cols * cell}px`;
      canvas!.style.height = `${rows * cell}px`;
      ctx!.imageSmoothingEnabled = false;
      draw();
    }

    function tick() {
      frame = requestAnimationFrame(tick);
      time += 0.016 * speed;
      if (entered < 1) entered = Math.min(1, entered + 0.022);
      draw();
    }

    function sync() {
      cancelAnimationFrame(frame);
      frame = 0;
      if (motion.matches) {
        entered = 1;
        draw();
        return;
      }
      if (!visible || document.hidden) return;
      frame = requestAnimationFrame(tick);
    }

    const onMove = (e: PointerEvent) => {
      const rect = canvas!.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * cols;
      pointer.y = ((e.clientY - rect.top) / rect.height) * rows;
      pointer.in = true;
    };
    const onLeave = () => {
      pointer.in = false;
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        sync();
      },
      { threshold: 0 }
    );
    const resizer = new ResizeObserver(measure);

    measure();
    observer.observe(host);
    resizer.observe(host);
    document.addEventListener('visibilitychange', sync);
    motion.addEventListener('change', sync);
    if (reactive) {
      host.addEventListener('pointermove', onMove);
      host.addEventListener('pointerleave', onLeave);
    }

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      motion.removeEventListener('change', sync);
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
    };
  }, [palette, key, cell, bias, speed, reactive, ramp]);

  return (
    <span aria-hidden="true" className={`g-dsurf ${className}`.trim()}>
      <canvas ref={canvasRef} />
    </span>
  );
}

export default DitherSurface;

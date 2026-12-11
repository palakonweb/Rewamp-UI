/**
 * status-core — the engine behind DitherStatus.
 *
 * It drove three indicators once - a Bayer-dithered one, a chunky LED one
 * and a film-grain one - which were the same component three times over:
 * same states, same labels, same layout, a different glyph renderer each.
 * The dithered one is the one the project kept (2026-12-11); the field
 * and the state vocabulary below are still written as a general engine,
 * so a second renderer can be added without touching it.
 *
 * Each indicator is a tiny canvas glyph driven by an *intensity field*: a pure
 * function of (x, y, t) returning 0..1, where x and y sweep -1..1 across the
 * glyph and y points down. The three components differ only in how they turn
 * that field into pixels - ordered (Bayer) threshold, chunky LED cells, or
 * re-rolled film grain - so the motion vocabulary stays identical across them.
 *
 * Palette: monochrome only (src/Agent.md). Dithering is a monochrome technique
 * by nature, so the "two inks" are a bright ink for highlights and a mid-grey
 * for the lower tones, read from the theme rather than from a hue.
 */

export type StatusState =
  | 'thinking'
  | 'searching'
  | 'reading'
  | 'streaming'
  | 'planning'
  | 'executing'
  | 'waiting'
  | 'syncing'
  | 'indexing'
  | 'verifying'
  | 'done'
  | 'error';

export type StatusTheme = 'dark' | 'light';

/** fg = highlight ink, accent = mid-tone ink, dim = resting label grey. */
export const STATUS_THEMES: Record<
  StatusTheme,
  { fg: string; dim: string; accent: string; bg: string }
> = {
  dark: { fg: '#FFFFFF', dim: '#737373', accent: '#8A8A8A', bg: '#000000' },
  light: { fg: '#000000', dim: '#A3A3A3', accent: '#737373', bg: '#FFFFFF' },
};

export const MONO =
  'ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace';

export const TAU = Math.PI * 2;

/* ------------------------------- math helpers ------------------------------ */

/** Deterministic 0..1 noise from up to three numbers. */
export const hash = (a: number, b: number, c = 0): number => {
  const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
  return s - Math.floor(s);
};

export const clamp = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Soft radial falloff, used as the building block for most fields. */
export const blob = (
  x: number,
  y: number,
  cx: number,
  cy: number,
  r: number
): number => Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (r * r));

/* ------------------------------ canvas helpers ----------------------------- */

export const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Size a square canvas for the current device pixel ratio and return its
 * context plus the device-pixel side length to draw into. Capped at 3x: past
 * that the extra fill cost buys nothing at these sizes.
 */
export function prepareCanvas(
  canvas: HTMLCanvasElement,
  cssSize: number
): { ctx: CanvasRenderingContext2D | null; px: number } {
  const dpr = Math.min(
    typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1,
    3
  );
  const px = Math.max(1, Math.round(cssSize * dpr));
  if (canvas.width !== px || canvas.height !== px) {
    canvas.width = px;
    canvas.height = px;
  }
  return { ctx: canvas.getContext('2d'), px };
}

/**
 * Canvas cannot read `var(--token)`, so resolve one against the live element
 * before painting. Anything else is passed through untouched.
 */
export function resolveColor(el: Element, color: string): string {
  if (!color || !color.includes('var(')) return color;
  const m = /var\(\s*(--[\w-]+)\s*(?:,\s*([^)]+))?\)/.exec(color);
  if (!m) return color;
  const resolved = getComputedStyle(el).getPropertyValue(m[1]).trim();
  return resolved || (m[2] ? m[2].trim() : '#000000');
}

/* --------------------------------- fields ---------------------------------- */

/** x, y in [-1, 1] (y points down), t in seconds -> 0..1 intensity. */
export type Field = (x: number, y: number, t: number) => number;

export const FIELDS: Record<StatusState, Field> = {
  // Three blobs orbiting one another.
  thinking: (x, y, t) =>
    clamp(
      blob(x, y, 0.5 * Math.cos(t * 2.1), 0.5 * Math.sin(t * 2.1), 0.42) +
        blob(
          x,
          y,
          0.45 * Math.cos(-t * 1.6 + 2),
          0.45 * Math.sin(-t * 1.6 + 2),
          0.38
        ) +
        blob(
          x,
          y,
          0.3 * Math.cos(t * 3.2 + 4),
          0.3 * Math.sin(t * 3.2 + 4),
          0.3
        )
    ),

  // Shaded globe spinning on its axis, with a bright limb.
  searching: (x, y, t) => {
    const d = Math.hypot(x, y);
    if (d > 0.95) return 0;
    if (d > 0.78) return 1;
    const z = Math.sqrt(1 - d * d);
    const lon = Math.atan2(x, z) + t * 1.8;
    const meridian = Math.pow(0.5 + 0.5 * Math.cos(lon * 3), 8);
    const equator = Math.abs(y) < 0.1 ? 0.8 : 0;
    return clamp(0.2 * z + meridian + equator);
  },

  // Lines of text with a highlight running down them.
  reading: (x, y, t) => {
    const rows = 5;
    const row = Math.floor(((y + 1) / 2) * rows);
    const inRow = Math.abs((((y + 1) / 2) * rows) % 1 - 0.5) < 0.3;
    if (!inRow) return 0;
    // Ragged right edge so it reads as prose, not as a grid.
    const width = 0.55 + 0.4 * hash(row, 3.7);
    if (x > width * 2 - 1) return 0;
    const cursor = ((t * 0.9) % 1.25) * rows - 0.5;
    const near = clamp(1 - Math.abs(row - cursor) * 1.1);
    return clamp(0.4 + 0.6 * near);
  },

  // Signal flowing left to right, trailing off behind the crest.
  streaming: (x, y, t) => {
    const h =
      0.3 * Math.sin(x * 2.6 - t * 3.4) + 0.16 * Math.sin(x * 5.3 - t * 5.1);
    const dist = Math.abs(y - h);
    if (dist < 0.13) return 1;
    return clamp(0.55 - (dist - 0.13) * 1.4);
  },

  // Nodes being wired into a route, one edge at a time.
  planning: (x, y, t) => {
    const nodes: [number, number][] = [
      [-0.62, 0.52],
      [-0.1, -0.5],
      [0.42, 0.2],
      [0.74, -0.58],
    ];
    const step = (t * 0.8) % (nodes.length + 0.6);
    let v = 0;
    nodes.forEach(([nx, ny], i) => {
      const lit = clamp(step - i);
      v += blob(x, y, nx, ny, 0.22) * (0.45 + 0.55 * lit);
      if (i === 0) return;
      const [px, py] = nodes[i - 1];
      // Distance to the segment joining this node to the previous one.
      const dx = nx - px;
      const dy = ny - py;
      const len = dx * dx + dy * dy || 1;
      const u = clamp(((x - px) * dx + (y - py) * dy) / len);
      if (u > lit) return;
      const d = Math.hypot(x - (px + dx * u), y - (py + dy * u));
      if (d < 0.07) v += 0.75;
    });
    return clamp(v);
  },

  // Columns stacking up in discrete steps.
  executing: (x, y, t) => {
    const cols = 4;
    const col = Math.min(cols - 1, Math.floor(((x + 1) / 2) * cols));
    const gap = Math.abs(((x + 1) / 2) * cols - col - 0.5) > 0.42;
    if (gap) return 0;
    const h = ((t * 0.7 + col * 0.18) % 1.3) / 1.1;
    const fromBottom = (1 - y) / 2;
    const rows = 6;
    const stepH = Math.floor(Math.min(h, 1) * rows) / rows;
    if (fromBottom > stepH) return 0;
    return clamp(0.55 + 0.45 * (1 - fromBottom / Math.max(stepH, 0.01)));
  },

  // Square breathing in and out.
  waiting: (x, y, t) => {
    const s = 0.3 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.2));
    const m = Math.max(Math.abs(x), Math.abs(y));
    if (m > s) return 0;
    return clamp(0.35 + 0.65 * (m / s));
  },

  // Two streams converging into one.
  syncing: (x, y, t) => {
    const pulse = 0.55 + 0.45 * Math.sin(y * 7 - t * 7);
    if (y < 0) {
      const cx = 0.7 * -y;
      const d = Math.min(Math.abs(x - cx), Math.abs(x + cx));
      return d < 0.17 ? pulse : 0;
    }
    return Math.abs(x) < 0.2 ? pulse : 0;
  },

  // Rows being swapped into order.
  indexing: (x, y, t) => {
    const rows = 5;
    const row = Math.floor(((y + 1) / 2) * rows);
    const inRow = Math.abs((((y + 1) / 2) * rows) % 1 - 0.5) < 0.32;
    if (!inRow) return 0;
    const phase = t * 1.6 + row * 0.7;
    const slide = 0.3 * Math.sin(phase);
    const width = 0.3 + 0.25 * (((row * 7) % 5) / 5);
    const left = -0.75 + slide;
    if (x < left || x > left + width * 2) return 0;
    return clamp(0.45 + 0.55 * (0.5 + 0.5 * Math.cos(phase)));
  },

  // A check mark drawing itself, over and over.
  verifying: (x, y, t) => {
    const p = (t * 0.85) % 1.35;
    const legs: [number, number, number, number][] = [
      [-0.62, 0.08, -0.16, 0.56],
      [-0.16, 0.56, 0.66, -0.52],
    ];
    let v = 0;
    let travelled = 0;
    for (const [ax, ay, bx, by] of legs) {
      const dx = bx - ax;
      const dy = by - ay;
      const len = Math.hypot(dx, dy);
      const drawn = clamp((p - travelled) / len);
      travelled += len;
      if (drawn <= 0) continue;
      const l2 = dx * dx + dy * dy;
      const u = clamp(((x - ax) * dx + (y - ay) * dy) / l2);
      if (u > drawn) continue;
      const d = Math.hypot(x - (ax + dx * u), y - (ay + dy * u));
      if (d < 0.14) v = Math.max(v, 1 - d * 2);
    }
    return clamp(v * 1.6);
  },

  // Finished check mark, held still.
  done: (x, y) => {
    const legs: [number, number, number, number][] = [
      [-0.62, 0.08, -0.16, 0.56],
      [-0.16, 0.56, 0.66, -0.52],
    ];
    let v = 0;
    for (const [ax, ay, bx, by] of legs) {
      const dx = bx - ax;
      const dy = by - ay;
      const l2 = dx * dx + dy * dy;
      const u = clamp(((x - ax) * dx + (y - ay) * dy) / l2);
      const d = Math.hypot(x - (ax + dx * u), y - (ay + dy * u));
      if (d < 0.15) v = Math.max(v, 1 - d * 1.9);
    }
    return clamp(v * 1.7);
  },

  // X, with an occasional torn scan row.
  error: (x, y, t) => {
    const glitchRow = Math.floor(t * 6) % 7 === 0;
    const xx = glitchRow && Math.abs(y - 0.2) < 0.25 ? x + 0.3 : x;
    if (Math.abs(xx) > 0.9 || Math.abs(y) > 0.9) return 0;
    return Math.abs(Math.abs(xx) - Math.abs(y)) < 0.2 ? 1 : 0;
  },
};

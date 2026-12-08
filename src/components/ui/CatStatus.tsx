"use client";

/**
 * CatStatus — an original pixel cat mascot that acts out each loading state.
 * Signature details: notched left ear, white belly, white-tipped tail.
 * The sprite is built on a 16x16 grid and can be drawn three ways:
 *   pixel  – flat LED cells with gaps
 *   dither – Bayer-shaded fur at 2x sub-resolution
 *   noise  – boiling film grain at 3x sub-resolution
 *
 * Monochrome (src/Agent.md): fur prints in the theme's mid ink and the white
 * belly, paws, whiskers and tail tip in the highlight ink, so the cat reads as
 * two tones of grey without relying on a hue. Shares status-core with the
 * Dither/Pixel/Noise status indicators.
 */

import React, { useEffect, useRef } from "react";
import {
  MONO,
  STATUS_THEMES,
  StatusTheme,
  hash,
  prepareCanvas,
  prefersReducedMotion,
  resolveColor,
} from "./status-core";

/* ---------------------------------- words --------------------------------- */

export type CatState =
  | "purring"
  | "sniffing"
  | "watching"
  | "kneading"
  | "stalking"
  | "pouncing"
  | "napping"
  | "grooming"
  | "hunting"
  | "blinking"
  | "content"
  | "hissing";

export const CAT_LABELS: Record<CatState, string> = {
  purring: "Purring",
  sniffing: "Sniffing",
  watching: "Watching",
  kneading: "Kneading",
  stalking: "Stalking",
  pouncing: "Pouncing",
  napping: "Napping",
  grooming: "Grooming",
  hunting: "Hunting",
  blinking: "Blinking",
  content: "Content",
  hissing: "Hissing",
};

const CAT_TERMINAL: CatState[] = ["content", "hissing"];

/* --------------------------------- sprite --------------------------------- */

const N = 16;
const EMPTY = 0, FUR = 1, LIGHT = 2, DARK = 3;
type Cell = 0 | 1 | 2 | 3;

class Sprite {
  a = new Uint8Array(N * N);
  ox = 0;
  oy = 0;
  set(x: number, y: number, v: Cell) {
    const X = x + this.ox, Y = y + this.oy;
    if (X >= 0 && X < N && Y >= 0 && Y < N) this.a[Y * N + X] = v;
  }
  rect(x: number, y: number, w: number, h: number, v: Cell) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, v);
  }
  dots(pts: [number, number][], v: Cell) {
    for (const [x, y] of pts) this.set(x, y, v);
  }
  get(x: number, y: number) {
    return this.a[y * N + x] as Cell;
  }
}

type Eyes = "open" | "big" | "happy" | "closed" | "angry";
type Ears = "up" | "flat" | "twitchL" | "twitchR";
type Tail = "a" | "b" | "c" | "up" | "puff" | "curl";

type Pose = {
  x?: number; y?: number;          // whole-body offset
  head?: number;                   // extra head drop (rows)
  eyes?: Eyes;
  look?: 0 | 1;                    // pupil column inside the 2-wide eye
  ears?: Ears;
  mouth?: "none" | "w" | "open";
  nose?: boolean;                  // nose lit
  tail?: Tail;
  pawL?: number; pawR?: number;    // -1 = lifted
  crouch?: boolean;
  groom?: boolean;                 // paw raised to face
  extra?: (s: Sprite) => void;     // particles, drawn in absolute coords
};

const TAILS: Record<Tail, [number, number][]> = {
  a: [[12, 12], [13, 12], [14, 11], [14, 10], [14, 9]],
  b: [[12, 12], [13, 12], [14, 12], [15, 11], [15, 10]],
  c: [[12, 12], [13, 11], [13, 10], [14, 9], [14, 8]],
  up: [[12, 12], [12, 11], [12, 10], [12, 9], [13, 8]],
  puff: [[12, 12], [13, 12], [12, 11], [13, 11], [12, 10], [13, 10], [12, 9], [13, 9], [13, 8]],
  curl: [[12, 13], [13, 13], [14, 13], [15, 12], [15, 11]],
};

function buildCat(p: Pose): Sprite {
  const s = new Sprite();
  s.ox = p.x ?? 0;
  s.oy = p.y ?? 0;
  const crouch = p.crouch ? 1 : 0;
  const hy = (p.head ?? 0) + crouch; // head offset

  /* tail (behind body) */
  const tail = TAILS[p.tail ?? "a"];
  tail.forEach(([x, y], i) => s.set(x, y + (p.tail === "curl" ? 0 : crouch), i === tail.length - 1 ? LIGHT : FUR));

  /* body */
  s.rect(4, 9 + crouch, 8, 5 - crouch, FUR);
  s.rect(6, 10 + crouch, 4, 3 - crouch, LIGHT); // white belly
  // paws
  const pl = p.pawL ?? 0, pr = p.pawR ?? 0;
  s.dots([[5, 14 + pl], [6, 14 + pl]], LIGHT);
  s.dots([[9, 14 + pr], [10, 14 + pr]], LIGHT);

  /* head */
  s.rect(2, 3 + hy, 12, 6, FUR);
  s.dots([[2, 3 + hy], [13, 3 + hy], [2, 8 + hy], [13, 8 + hy]], EMPTY);

  /* ears */
  const ears = p.ears ?? "up";
  const earUpL = () => { s.dots([[2, 1 + hy]], FUR); s.rect(2, 2 + hy, 3, 1, FUR); s.set(3, 2 + hy, LIGHT); }; // notched: no (3,1)
  const earUpR = () => { s.rect(12, 1 + hy, 2, 1, FUR); s.rect(11, 2 + hy, 3, 1, FUR); s.set(12, 2 + hy, LIGHT); };
  const earFlatL = () => s.dots([[1, 3 + hy], [0, 4 + hy], [1, 4 + hy]], FUR);
  const earFlatR = () => s.dots([[14, 3 + hy], [15, 4 + hy], [14, 4 + hy]], FUR);
  if (ears === "up") { earUpL(); earUpR(); }
  if (ears === "flat") { earFlatL(); earFlatR(); }
  if (ears === "twitchL") { earFlatL(); earUpR(); }
  if (ears === "twitchR") { earUpL(); earFlatR(); }

  /* face */
  const ey = 5 + hy;
  const eyes = p.eyes ?? "open";
  const look = p.look ?? 1;
  if (eyes === "open" || eyes === "angry") {
    s.rect(4, ey, 2, 2, LIGHT);
    s.rect(10, ey, 2, 2, LIGHT);
    s.rect(4 + look, ey, 1, 2, DARK);
    s.rect(10 + look, ey, 1, 2, DARK);
    if (eyes === "angry") s.dots([[4, ey - 1], [11, ey - 1]], DARK);
  } else if (eyes === "big") {
    s.rect(4, ey, 2, 2, DARK);
    s.rect(10, ey, 2, 2, DARK);
    s.dots([[4, ey], [10, ey]], LIGHT); // glints
  } else if (eyes === "happy") {
    s.dots([[3, ey + 1], [4, ey], [5, ey + 1], [10, ey + 1], [11, ey], [12, ey + 1]], DARK);
  } else {
    s.dots([[4, ey + 1], [5, ey + 1], [10, ey + 1], [11, ey + 1]], DARK);
  }

  // nose + whiskers
  s.dots([[7, 7 + hy], [8, 7 + hy]], p.nose === false ? FUR : LIGHT);
  s.dots([[1, 7 + hy], [14, 7 + hy]], LIGHT);

  // mouth
  if (p.mouth === "w") s.dots([[6, 8 + hy], [9, 8 + hy]], DARK);
  if (p.mouth === "open") s.rect(6, 8 + hy, 4, 1, DARK);

  // paw to face
  if (p.groom) s.dots([[4, 8 + hy], [3, 9 + hy], [4, 9 + hy]], LIGHT);

  // particles in absolute space
  if (p.extra) {
    const ox = s.ox, oy = s.oy;
    s.ox = 0; s.oy = 0;
    p.extra(s);
    s.ox = ox; s.oy = oy;
  }
  return s;
}

/* ---------------------------------- poses --------------------------------- */

const fract = (v: number) => v - Math.floor(v);
const tick = (t: number, hz: number, n: number) => Math.floor(t * hz) % n;

const POSES: Record<CatState, (t: number) => Pose> = {
  purring: (t) => ({
    eyes: "happy",
    mouth: "w",
    tail: (["a", "c"] as Tail[])[tick(t, 2, 2)],
    extra: (s) => {
      if (tick(t, 8, 2)) s.dots([[0, 5], [15, 5], [0, 9], [15, 9]], LIGHT);
    },
  }),

  sniffing: (t) => {
    const k = tick(t, 1.5, 4);
    return {
      x: k === 1 ? -1 : k === 3 ? 1 : 0,
      look: k === 1 ? 0 : 1,
      nose: tick(t, 7, 2) === 0,
      tail: "a",
    };
  },

  watching: (t) => ({
    look: tick(t, 1.6, 2) as 0 | 1,
    head: tick(t, 0.8, 3) === 2 ? 1 : 0,
    tail: (["a", "b", "a", "c"] as Tail[])[tick(t, 2, 4)],
  }),

  kneading: (t) => {
    const k = tick(t, 4, 2);
    return { eyes: "happy", pawL: k ? -1 : 0, pawR: k ? 0 : -1, head: k, tail: "curl" };
  },

  stalking: (t) => ({
    crouch: true,
    eyes: "angry",
    look: 1,
    ears: "flat",
    x: fract(t * 0.6) < 0.45 ? (tick(t, 10, 2) ? 1 : 0) : 0, // butt wiggle bursts
    tail: (["up", "c"] as Tail[])[tick(t, 5, 2)],
  }),

  pouncing: (t) => {
    const c = fract(t * 0.7);
    if (c < 0.35) return { crouch: true, eyes: "big", ears: "flat", tail: "up", x: tick(t, 10, 2) };
    if (c < 0.6) return { y: c < 0.47 ? -2 : -1, eyes: "big", pawL: -1, pawR: -1, tail: "b" };
    return { eyes: "open", tail: "a" };
  },

  napping: (t) => ({
    eyes: "closed",
    head: 1,
    tail: "curl",
    nose: true,
    extra: (s) => {
      for (let i = 0; i < 3; i++) {
        const ph = fract(t * 0.5 + i / 3);
        const x = 13 + Math.floor(ph * 3);
        const y = 3 - Math.floor(ph * 4);
        if (ph < 0.85) s.set(x, y, LIGHT);
      }
    },
  }),

  grooming: (t) => {
    const k = tick(t, 2.5, 4);
    return { groom: k !== 3, eyes: k === 3 ? "open" : "happy", head: k === 1 ? 1 : 0, tail: "a" };
  },

  hunting: (t) => {
    const k = tick(t, 3, 6);
    return {
      ears: k === 1 ? "twitchL" : k === 4 ? "twitchR" : "up",
      eyes: tick(t, 0.7, 2) ? "big" : "open",
      look: tick(t, 1.2, 2) as 0 | 1,
      tail: (["a", "b"] as Tail[])[tick(t, 3, 2)],
    };
  },

  blinking: (t) => {
    const c = fract(t * 0.45);
    return { eyes: c > 0.62 && c < 0.8 ? "closed" : "open", tail: "a" };
  },

  content: () => ({ eyes: "happy", mouth: "w", tail: "curl" }),

  hissing: (t) => ({
    eyes: "angry",
    ears: "flat",
    mouth: "open",
    tail: "puff",
    x: fract(t * 0.6) < 0.3 ? (tick(t, 14, 2) ? 1 : -1) : 0,
    extra: (s) => {
      // raised fur on the back
      if (tick(t, 6, 2)) s.dots([[3, 9], [12, 9]], LIGHT);
    },
  }),
};

/* --------------------------------- render --------------------------------- */

export type CatVariant = "pixel" | "dither" | "noise";

const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const SUB: Record<CatVariant, number> = { pixel: 1, dither: 2, noise: 3 };
const FPS: Record<CatVariant, number> = { pixel: 10, dither: 30, noise: 24 };

export type CatGlyphProps = {
  state: CatState;
  variant?: CatVariant;
  size?: number;
  color?: string;
  accent?: string;
  speed?: number;
  className?: string;
};

export function CatGlyph({
  state,
  variant = "pixel",
  size = 22,
  color = "#FFFFFF",
  accent = "#8A8A8A",
  speed = 1,
  className,
}: CatGlyphProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const { ctx, px } = prepareCanvas(canvas, size);
    if (!ctx) return;

    const inkHi = resolveColor(canvas, color);
    const inkLo = resolveColor(canvas, accent);
    const pose = POSES[state];
    const sub = SUB[variant];
    const res = N * sub;
    const cell = px / res;
    const fps = FPS[variant];
    const still = prefersReducedMotion() || state === "content";
    const t0 = performance.now() - hash(size, sub, 4) * 1500;
    let raf = 0;
    let last = -1;

    const draw = (now: number) => {
      const frame = Math.floor((((now - t0) / 1000) * speed) * fps);
      if (frame !== last) {
        last = frame;
        const sprite = buildCat(pose(frame / fps));
        const hi = new Path2D();
        const lo = new Path2D();
        const ghost = new Path2D();
        const gap = variant === "pixel" ? cell * 0.12 : 0;

        for (let j = 0; j < res; j++) {
          for (let i = 0; i < res; i++) {
            const c = sprite.get(Math.floor(i / sub), Math.floor(j / sub));
            const x = i * cell, y = j * cell;

            if (variant === "pixel") {
              const target = c === FUR ? lo : c === LIGHT ? hi : ghost;
              target.rect(x + gap, y + gap, cell - gap * 2, cell - gap * 2);
              continue;
            }

            // tone: fur shaded top-lit, light = 1, dark/empty = 0
            const v = c === LIGHT ? 1 : c === FUR ? 0.9 - (j / res) * 0.45 : 0;
            if (v === 0) continue;
            const th =
              variant === "dither"
                ? BAYER4[(j & 3) * 4 + (i & 3)]
                : hash(i, j, 0.37) * 0.25 + hash(i, j, frame * 0.013 + 1.1) * 0.75;
            if (v <= th) continue;
            (c === LIGHT ? hi : lo).rect(Math.round(x), Math.round(y), Math.ceil(cell), Math.ceil(cell));
          }
        }

        ctx.clearRect(0, 0, px, px);
        if (variant === "pixel") {
          ctx.globalAlpha = 0.07;
          ctx.fillStyle = inkHi;
          ctx.fill(ghost);
          ctx.globalAlpha = 1;
        }
        ctx.fillStyle = inkLo;
        ctx.fill(lo);
        ctx.fillStyle = inkHi;
        ctx.fill(hi);
      }
      if (!still) raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [state, variant, size, color, accent, speed]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={className}
      style={{ width: size, height: size, flexShrink: 0, display: "block" }}
    />
  );
}

/* --------------------------------- status --------------------------------- */

export type CatStatusProps = {
  state: CatState;
  variant?: CatVariant;
  label?: string;
  theme?: StatusTheme;
  accent?: string;
  iconSize?: number;
  className?: string;
  style?: React.CSSProperties;
};

export function CatStatus({
  state,
  variant = "pixel",
  label,
  theme = "dark",
  accent,
  iconSize = 22,
  className,
  style,
}: CatStatusProps) {
  const c = STATUS_THEMES[theme];
  const mid = accent ?? c.accent;
  const terminal = CAT_TERMINAL.includes(state);
  const text = label ?? CAT_LABELS[state];

  return (
    <div
      role="status"
      aria-live="polite"
      className={className}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 12,
        fontFamily: MONO,
        fontSize: 14,
        letterSpacing: "0.02em",
        lineHeight: 1,
        ...style,
      }}
    >
      <CatStyles />
      <CatGlyph state={state} variant={variant} size={iconSize} color={c.fg} accent={mid} />
      {terminal ? (
        <span style={{ color: c.fg, fontWeight: 600 }}>{text}</span>
      ) : (
        <span
          className="cs-shimmer"
          style={{ "--cs-dim": c.dim, "--cs-fg": c.fg, "--cs-accent": mid } as React.CSSProperties}
        >
          {text}
          <span className="cs-dots" />
        </span>
      )}
    </div>
  );
}

function CatStyles() {
  return (
    <style>{`
      .cs-shimmer {
        background: linear-gradient(90deg,
          var(--cs-dim) 0%, var(--cs-dim) 38%, var(--cs-accent) 45%,
          var(--cs-fg) 50%, var(--cs-accent) 55%, var(--cs-dim) 62%, var(--cs-dim) 100%);
        background-size: 300% 100%;
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        animation: cs-sweep 2.4s linear infinite;
      }
      .cs-dots { display: inline-block; width: 2ch; text-align: left; }
      .cs-dots::after { content: ".."; animation: cs-dots 1.2s steps(1) infinite; }
      @keyframes cs-sweep { from { background-position: 100% 0; } to { background-position: 0% 0; } }
      @keyframes cs-dots { 0% { content: ""; } 25% { content: "."; } 50% { content: ".."; } }
      @media (prefers-reduced-motion: reduce) {
        .cs-shimmer { animation: none; color: var(--cs-fg); }
        .cs-dots::after { animation: none; }
      }
    `}</style>
  );
}

export default CatStatus;

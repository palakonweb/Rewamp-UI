"use client";

/**
 * CatBadge — soft pill status badge with a solid pixel-cat face.
 * The face is a flat single-colour sprite (no outline, no texture);
 * eyes and mouth are cut-outs, so they show the pill behind them.
 *
 *   <CatBadge status="pending" />
 *   <CatBadge tone="blue" mood="happy" label="Deployed" />
 *
 * NOTE ON COLOUR: this component is the one sanctioned exception to the
 * monochrome rule in src/Agent.md, by the owner's explicit decision. Status
 * badges are the one place where hue does real work - amber/green/red carry
 * meaning at a glance that tone alone cannot - so the eleven tones are kept
 * as designed. `tone="gray"` is available wherever a badge should stay
 * neutral. scripts/check-monochrome.mjs allowlists this file; do not take
 * that as licence to reintroduce hue elsewhere.
 */

import React, { useEffect, useRef } from "react";

/* ---------------------------------- tones --------------------------------- */

export type CatTone =
  | "amber" | "orange" | "red" | "pink" | "purple"
  | "blue" | "cyan" | "teal" | "green" | "slate" | "gray";

type ToneSpec = { bg: string; border: string; fg: string };

// [light bg, light border, light text, dark rgb, dark text]
const T: Record<CatTone, [string, string, string, string, string]> = {
  amber:  ["#fde0b3", "#efbb6a", "#d97a06", "245,158,11", "#fbb24a"],
  orange: ["#ffd5bf", "#f3a07a", "#e2520f", "249,115,22", "#ff9a5c"],
  red:    ["#f8d0d1", "#e09a9d", "#d0282f", "239,68,68", "#ff7b7f"],
  pink:   ["#fbd3e9", "#eb9cc6", "#d1267f", "236,72,153", "#ff86c3"],
  purple: ["#e3d6ff", "#b59cf0", "#7136e0", "139,92,246", "#b69bff"],
  blue:   ["#cfdbff", "#93abf2", "#2453e3", "77,125,255", "#86a6ff"],
  cyan:   ["#c8eefa", "#82cbe6", "#0780ad", "6,182,212", "#5fd3ee"],
  teal:   ["#c3efe6", "#7fcdbd", "#0c8a73", "20,184,166", "#4fd8c0"],
  green:  ["#bfedc9", "#82c895", "#13a03f", "34,197,94", "#5bd88a"],
  slate:  ["#dde3ec", "#aab6c7", "#3d4c63", "148,163,184", "#b4c2d6"],
  gray:   ["#dcdcdc", "#b4b4b4", "#121212", "255,255,255", "#e6e6e6"],
};

export const CAT_TONES: Record<"light" | "dark", Record<CatTone, ToneSpec>> = {
  light: Object.fromEntries(
    Object.entries(T).map(([k, v]) => [k, { bg: v[0], border: v[1], fg: v[2] }])
  ) as Record<CatTone, ToneSpec>,
  dark: Object.fromEntries(
    Object.entries(T).map(([k, v]) => [
      k,
      k === "gray"
        ? { bg: "rgba(255,255,255,.08)", border: "rgba(255,255,255,.22)", fg: v[4] }
        : { bg: `rgba(${v[3]},.15)`, border: `rgba(${v[3]},.40)`, fg: v[4] },
    ])
  ) as Record<CatTone, ToneSpec>,
};

/* --------------------------------- presets -------------------------------- */

export type CatMood =
  | "watching" | "perky" | "happy" | "upset" | "sleepy" | "thinking"
  | "sneaky" | "waiting" | "focused" | "dizzy" | "glasses" | "wink"
  | "live" | "love" | "curious" | "bored" | "shocked" | "grumpy" | "glitch";

export type CatBadgeStatus =
  | "pending" | "submitted" | "success" | "failed" | "expired" | "loading"
  | "draft" | "queued" | "inProgress" | "syncing" | "inReview" | "approved"
  | "live" | "new" | "scheduled" | "paused" | "warning" | "rejected" | "offline";

export const CAT_PRESETS: Record<CatBadgeStatus, { tone: CatTone; mood: CatMood; label: string }> = {
  pending:    { tone: "amber",  mood: "watching", label: "Pending" },
  submitted:  { tone: "blue",   mood: "perky",    label: "Submitted" },
  success:    { tone: "green",  mood: "happy",    label: "Success" },
  failed:     { tone: "red",    mood: "upset",    label: "Failed" },
  expired:    { tone: "gray",   mood: "sleepy",   label: "Expired" },
  loading:    { tone: "blue",   mood: "thinking", label: "Loading" },
  draft:      { tone: "slate",  mood: "sneaky",   label: "Draft" },
  queued:     { tone: "slate",  mood: "waiting",  label: "Queued" },
  inProgress: { tone: "blue",   mood: "focused",  label: "In progress" },
  syncing:    { tone: "cyan",   mood: "dizzy",    label: "Syncing" },
  inReview:   { tone: "purple", mood: "glasses",  label: "In review" },
  approved:   { tone: "green",  mood: "wink",     label: "Approved" },
  live:       { tone: "teal",   mood: "live",     label: "Live" },
  new:        { tone: "pink",   mood: "love",     label: "New" },
  scheduled:  { tone: "cyan",   mood: "curious",  label: "Scheduled" },
  paused:     { tone: "amber",  mood: "bored",    label: "Paused" },
  warning:    { tone: "orange", mood: "shocked",  label: "Warning" },
  rejected:   { tone: "red",    mood: "grumpy",   label: "Rejected" },
  offline:    { tone: "gray",   mood: "glitch",   label: "Offline" },
};

/* ---------------------------------- sprite -------------------------------- */
/*  18 × 14 grid. 1 = fur (solid), 0 = empty / cut-out.                       */
/*  Face is 12 × 9 at (3,4); the right-hand margin holds little extras.       */

const W = 18;
const H = 14;

type Grid = Uint8Array;

const blank = () => new Uint8Array(W * H);
const put = (g: Grid, x: number, y: number, v: 0 | 1) => {
  if (x >= 0 && x < W && y >= 0 && y < H) g[y * W + x] = v;
};

type Eyes =
  | "open" | "happy" | "closed" | "x" | "up" | "half" | "wink"
  | "heart" | "big" | "flat" | "spin" | "brows" | "glasses" | "dot";

type Face = {
  dx?: number;
  dy?: number;
  ears?: "up" | "flat" | "perk" | "left";
  eyes?: Eyes;
  look?: -1 | 0 | 1;
  spin?: number;                         // 0..3 for spinning pupils
  mouth?: "none" | "smile" | "frown" | "o" | "flat";
  z?: number;                            // sleepy z phase, <0 none
  dots?: number;                         // thinking dots
  scan?: number;                         // glitch: row cut through the face
  extra?: "question" | "heart" | "arcs1" | "arcs2" | "sweat" | "bang";
};

function drawFace(f: Face): Grid {
  const g = blank();
  const ox = 3 + (f.dx ?? 0);
  const oy = 4 + (f.dy ?? 0);
  const P = (x: number, y: number, v: 0 | 1 = 1) => put(g, ox + x, oy + y, v);
  const E = (x: number, y: number) => P(x, y, 0);
  const A = (pts: [number, number][]) => pts.forEach(([x, y]) => put(g, x, y, 1));

  // head: 12 × 9, softly rounded at the chin
  for (let y = 0; y < 9; y++)
    for (let x = 0; x < 12; x++)
      if (!(y === 8 && (x <= 1 || x >= 10))) P(x, y);

  // ears
  const ears = f.ears ?? "up";
  const earL = (lift: number) => {
    P(0, -1); P(1, -1); P(2, -1); P(3, -1);
    P(0, -2 - lift); P(1, -2 - lift); P(2, -2 - lift);
    P(0, -3 - lift); P(1, -3 - lift);
    if (lift) { P(0, -2); P(1, -2); P(2, -2); }
  };
  const earR = (lift: number) => {
    P(8, -1); P(9, -1); P(10, -1); P(11, -1);
    P(9, -2 - lift); P(10, -2 - lift); P(11, -2 - lift);
    P(10, -3 - lift); P(11, -3 - lift);
    if (lift) { P(9, -2); P(10, -2); P(11, -2); }
  };
  if (ears === "up") { earL(0); earR(0); }
  if (ears === "perk") { earL(1); earR(1); }
  if (ears === "left") { earL(1); earR(0); }
  if (ears === "flat") {
    P(-1, 0); P(-1, -1); P(0, -1); P(-2, -1);
    P(12, 0); P(12, -1); P(11, -1); P(13, -1);
  }

  // whiskers
  P(-1, 5); P(12, 5);

  // eyes — cut-outs
  const look = f.look ?? 0;
  const L = 3 + look, R = 8 + look;
  const both = (fn: (x: number) => void) => { fn(L); fn(R); };
  switch (f.eyes ?? "open") {
    case "open": both((x) => { E(x, 3); E(x, 4); }); break;
    case "up": both((x) => { E(x, 2); E(x, 3); }); break;
    case "dot": both((x) => E(x, 4)); break;
    case "happy": both((x) => { E(x - 1, 4); E(x, 3); E(x + 1, 4); }); break;
    case "closed": both((x) => { E(x - 1, 4); E(x, 4); E(x + 1, 4); }); break;
    case "half": both((x) => { E(x, 4); E(x + 1, 4); }); break;
    case "flat": // grumpy: flat eyes + angled brows
      both((x) => { E(x - 1, 4); E(x, 4); E(x + 1, 4); });
      E(L - 1, 2); E(L, 3); E(R + 1, 2); E(R, 3);
      break;
    case "x": both((x) => { E(x - 1, 2); E(x + 1, 2); E(x, 3); E(x - 1, 4); E(x + 1, 4); }); break;
    case "wink": E(L, 3); E(L, 4); E(R - 1, 4); E(R, 3); E(R + 1, 4); break;
    case "big": both((x) => { E(x - 1, 3); E(x, 3); E(x - 1, 4); E(x, 4); }); break;
    case "brows": // determined
      both((x) => { E(x, 3); E(x, 4); });
      E(L - 1, 1); E(L, 2); E(R + 1, 1); E(R, 2);
      break;
    case "heart":
      both((x) => { E(x - 1, 2); E(x + 1, 2); E(x - 1, 3); E(x, 3); E(x + 1, 3); E(x, 4); });
      break;
    case "spin": {
      const ring: [number, number][] = [[0, 0], [1, 0], [1, 1], [0, 1]];
      both((x) => {
        E(x - 1, 2); E(x, 2); E(x + 1, 2); E(x - 1, 3); E(x + 1, 3); E(x - 1, 4); E(x, 4); E(x + 1, 4);
        E(x, 3);
        const [rx, ry] = ring[(f.spin ?? 0) % 4];
        P(x - 1 + rx * 2, 2 + ry * 2);
      });
      break;
    }
    case "glasses": {
      // frames are cut-outs; lenses stay fur with a moving pupil
      for (const fx of [1, 7]) {
        for (let x = fx; x < fx + 4; x++) { E(x, 1); E(x, 5); }
        for (let y = 1; y < 6; y++) { E(fx, y); E(fx + 3, y); }
        E(fx + 1 + (look > 0 ? 1 : 0), 3);
      }
      E(5, 3); E(6, 3); // bridge
      break;
    }
  }

  // nose + mouth
  E(5, 6); E(6, 6);
  switch (f.mouth) {
    case "smile": E(4, 7); E(5, 8); E(6, 8); E(7, 7); break;
    case "frown": E(4, 8); E(5, 7); E(6, 7); E(7, 8); break;
    case "o": E(5, 7); E(6, 7); E(5, 8); E(6, 8); break;
    case "flat": E(4, 8); E(5, 8); E(6, 8); E(7, 8); break;
  }

  // glitch scanline
  if (f.scan !== undefined && f.scan >= 0) for (let x = -1; x < 13; x++) E(x, f.scan);

  // extras live in absolute coordinates, top-right margin
  if (f.z !== undefined && f.z >= 0) {
    const zx = 15 + Math.floor(f.z * 2);
    const zy = 3 - Math.floor(f.z * 3);
    put(g, zx, zy, 1);
    if (f.z > 0.4) put(g, zx + 1, zy - 2, 1);
  }
  if (f.dots !== undefined && f.dots >= 0) for (let i = 0; i < f.dots; i++) put(g, 15 + i, 1, 1);
  switch (f.extra) {
    case "question": A([[15, 0], [16, 0], [17, 1], [16, 2], [16, 4]]); break;
    case "bang": A([[16, 0], [16, 1], [16, 2], [16, 4]]); break;
    case "heart": A([[15, 1], [17, 1], [15, 2], [16, 2], [17, 2], [16, 3]]); break;
    case "sweat": A([[15, 4], [15, 5], [16, 5]]); break;
    case "arcs1": A([[1, 7], [1, 8], [16, 7], [16, 8]]); break;
    case "arcs2": A([[1, 7], [1, 8], [16, 7], [16, 8], [0, 6], [0, 9], [17, 6], [17, 9]]); break;
  }
  return g;
}

/* ---------------------------------- moods --------------------------------- */

const step = (t: number, hz: number, n: number) => Math.floor(t * hz) % n;
const frac = (v: number) => v - Math.floor(v);
const blinking = (t: number, rate = 0.35) => frac(t * rate) > 0.93;

const MOODS: Record<CatMood, (t: number) => Face> = {
  watching: (t) => {
    const k = step(t, 1.2, 4);
    return { eyes: blinking(t) ? "closed" : "open", look: k === 1 ? -1 : k === 3 ? 1 : 0 };
  },
  perky: (t) => {
    const c = frac(t * 0.8);
    return { dy: c < 0.12 ? -1 : 0, ears: c < 0.3 ? "perk" : "up", eyes: c < 0.3 ? "up" : "open" };
  },
  happy: (t) => ({ eyes: "happy", mouth: "smile", dy: frac(t * 0.9) < 0.1 ? -1 : 0 }),
  upset: (t) => ({
    eyes: "x", ears: "flat", mouth: "frown",
    dx: frac(t * 0.6) < 0.25 ? (step(t, 16, 2) ? 1 : -1) : 0,
  }),
  sleepy: (t) => ({ eyes: "closed", dy: step(t, 0.8, 2), z: frac(t * 0.5) }),
  thinking: (t) => ({ eyes: "up", look: step(t, 0.7, 2) ? 1 : 0, dots: step(t, 3, 4) }),

  // draft: shifty half-lidded side-eye
  sneaky: (t) => ({ eyes: "half", look: step(t, 0.6, 2) ? 1 : -1, mouth: "flat" }),
  // queued: patient, eyes up, little sway, blinks
  waiting: (t) => ({ eyes: blinking(t, 0.5) ? "closed" : "up", dx: step(t, 1, 2) ? 0 : -1 }),
  // in progress: determined brows, quick working bob
  focused: (t) => ({ eyes: "brows", dy: step(t, 5, 2) ? 0 : -1, extra: step(t, 1.2, 3) === 0 ? "sweat" : undefined }),
  // syncing: spinning pupils
  dizzy: (t) => ({ eyes: "spin", spin: step(t, 8, 4) }),
  // in review: reading glasses, eyes scan across
  glasses: (t) => ({ eyes: "glasses", look: step(t, 1.4, 2) ? 1 : 0, dy: step(t, 0.7, 4) === 3 ? 1 : 0 }),
  // approved: wink + smile
  wink: (t) => {
    const c = frac(t * 0.6);
    return { eyes: c < 0.45 ? "wink" : "open", mouth: "smile", ears: c < 0.45 ? "left" : "up" };
  },
  // live: broadcast arcs pulsing on both sides
  live: (t) => {
    const k = step(t, 3, 3);
    return { eyes: blinking(t) ? "closed" : "open", mouth: "smile", extra: k === 0 ? undefined : k === 1 ? "arcs1" : "arcs2" };
  },
  // new: heart eyes, floating heart
  love: (t) => ({ eyes: "heart", mouth: "smile", dy: frac(t) < 0.12 ? -1 : 0, extra: step(t, 2, 2) ? "heart" : undefined }),
  // scheduled: head-tilt ear, question mark
  curious: (t) => ({ eyes: "up", look: 1, ears: step(t, 1, 2) ? "left" : "up", extra: step(t, 1.6, 2) ? "question" : undefined }),
  // paused: bored half-eyes, the odd yawn
  bored: (t) => {
    const yawn = frac(t * 0.3) > 0.8;
    return { eyes: yawn ? "closed" : "half", mouth: yawn ? "o" : "flat", dy: yawn ? -1 : 0 };
  },
  // warning: wide eyes, O mouth, exclamation
  shocked: (t) => ({ eyes: "big", mouth: "o", ears: "perk", extra: step(t, 2.5, 2) ? "bang" : undefined, dy: frac(t * 0.8) < 0.08 ? -1 : 0 }),
  // rejected: grumpy brows, ears back, frown
  grumpy: (t) => ({ eyes: "flat", ears: "flat", mouth: "frown", dx: frac(t * 0.4) < 0.06 ? 1 : 0 }),
  // offline: tiny dot eyes, scanline glitching through
  glitch: (t) => {
    const k = step(t, 8, 12);
    return { eyes: "dot", mouth: "flat", scan: k < 9 ? k : -1, dx: k === 10 ? 1 : k === 11 ? -1 : 0 };
  },
};

/* ---------------------------------- glyph --------------------------------- */

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export type CatFaceProps = {
  mood: CatMood;
  /** CSS px per sprite pixel — keep it a whole or half number for crisp edges */
  scale?: number;
  color?: string;
  fps?: number;
  className?: string;
};

export function CatFace({ mood, scale = 1.5, color = "currentColor", fps = 8, className }: CatFaceProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.max(1, Math.round(window.devicePixelRatio || 1));
    const cell = Math.max(1, Math.round(scale * dpr)); // integer device px per sprite px
    canvas.width = W * cell;
    canvas.height = H * cell;
    const ink = color === "currentColor" ? getComputedStyle(canvas).color : color;
    const still = prefersReducedMotion();
    const fn = MOODS[mood];
    const t0 = performance.now();
    let raf = 0;
    let last = -1;

    const draw = (now: number) => {
      const frame = Math.floor(((now - t0) / 1000) * fps);
      if (frame !== last) {
        last = frame;
        const g = drawFace(fn(still ? 0 : frame / fps));
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = ink;
        for (let y = 0; y < H; y++)
          for (let x = 0; x < W; x++)
            if (g[y * W + x]) ctx.fillRect(x * cell, y * cell, cell, cell);
      }
      if (!still) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [mood, scale, color, fps]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={className}
      style={{ width: W * scale, height: H * scale, display: "block", flexShrink: 0 }}
    />
  );
}

/* ---------------------------------- badge --------------------------------- */

export type CatBadgeProps = {
  /** preset: sets tone, mood and label */
  status?: CatBadgeStatus;
  tone?: CatTone;
  mood?: CatMood;
  label?: string;
  theme?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  className?: string;
  style?: React.CSSProperties;
};

const SIZES = {
  sm: { font: 13, padX: 10, padY: 4, scale: 1, gap: 6 },
  md: { font: 15, padX: 13, padY: 6, scale: 1.5, gap: 8 },
  lg: { font: 22, padX: 18, padY: 9, scale: 2, gap: 10 },
};

export function CatBadge({
  status = "pending",
  tone,
  mood,
  label,
  theme = "light",
  size = "md",
  className,
  style,
}: CatBadgeProps) {
  const preset = CAT_PRESETS[status];
  const t = CAT_TONES[theme][tone ?? preset.tone];
  const s = SIZES[size];
  const text = label ?? preset.label;

  return (
    <span
      role="status"
      className={className}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: s.gap,
        padding: `${s.padY}px ${s.padX}px ${s.padY}px ${s.padX - 3}px`,
        borderRadius: 999,
        background: t.bg,
        border: `1px solid ${t.border}`,
        boxShadow:
          theme === "light"
            ? "inset 0 1px 0 rgba(255,255,255,.65), inset 0 -1px 0 rgba(0,0,0,.04), 0 1px 1px rgba(0,0,0,.05)"
            : "inset 0 1px 0 rgba(255,255,255,.06)",
        color: t.fg,
        fontFamily: "'SF Pro', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        fontSize: s.font,
        fontWeight: 500,
        lineHeight: 1.2,
        letterSpacing: "-0.01em",
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      <CatFace mood={mood ?? preset.mood} scale={s.scale} color={t.fg} />
      {text}
    </span>
  );
}

export default CatBadge;

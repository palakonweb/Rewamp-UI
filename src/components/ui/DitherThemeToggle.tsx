"use client";

import React, { useCallback, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { motion } from "framer-motion";

/**
 * DitherThemeToggle — a light/dark switch with a dithered sweep.
 *
 * Built first as an exact replica of the supplied recording, then dithered:
 * every soft edge in it - the line where the new view meets the old, and the
 * coloured band riding ahead of that line - is drawn as square pixels on an
 * ordered Bayer threshold instead of a gradient. Timing, colour and the way
 * the band's hue follows its height are the reference's, unchanged.
 * The change does not radiate from the switch - it sweeps down the surface,
 * top to bottom, as a soft band of coloured light. The old view stays visible
 * below the band and the new one fills in above it, and the band's colour
 * depends on where it is: going to dark it is lime at the top, mint through
 * the middle and cyan to indigo at the bottom; going to light it is teal,
 * blue, then violet. A faint tint arrives a beat before the band does.
 *
 * Measured off the recording: ~1.5s end to end, a slow first half-second
 * while the tint gathers at the top, then a fast sweep that eases into the
 * bottom edge. The band covers a little under half the surface's height.
 *
 * How: the View Transitions API. It snapshots the surface before and after
 * the change, and the reveal is a mask moving down the new snapshot, with a
 * second, fixed element carrying the colour - which is why the hue can be
 * tied to position rather than time. `target` scopes it to one element (it
 * gets a view-transition-name for the duration); without one it is the
 * whole document.
 *
 * Where the API is missing, or the reader asks for reduced motion, the theme
 * simply swaps.
 *
 *   <DitherThemeToggle value={dark} onChange={setDark} target={panelRef} />
 *
 * The control is an iOS-style switch with the physics of the real one: the
 * knob rides a spring across the track, and while it is held it stretches
 * toward the side it is about to travel to, then snaps back to round as it
 * lands. No glyph, no label - the sweep is the feedback.
 */

export interface DitherThemeToggleProps {
  /** Controlled state. Leave it out to let the toggle hold its own. */
  value?: boolean;
  /** Called with the new state, inside the transition. */
  onChange?: (dark: boolean) => void;
  /** What sweeps. Defaults to the whole document. */
  target?: React.RefObject<HTMLElement | null>;
  /** Sweep duration in ms. Default 1500. */
  duration?: number;
  /** Dither cell size in px. Bigger is chunkier. Default 8. */
  cell?: number;
  className?: string;
}

/* The band's colour, top to bottom, for each direction - sampled off the
   recording at the top, middle and bottom of the page as the band crossed. */
const TO_DARK = ["#d4e06a", "#a7dd8a", "#79cbb0", "#6aa6d4", "#4a5fb0"];
const TO_LIGHT = ["#58c9b8", "#5fa9cf", "#7b8fd8", "#9a82d8", "#b59be6"];

/* An 8x8 ordered (Bayer) threshold, 0..63. */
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

/**
 * A dithered mask, three surfaces tall, as a data URL. `alpha(f)` is the
 * soft profile the reference uses, f running 0..1 down the mask; every cell
 * is drawn fully on or fully off, on the Bayer threshold, so the profile
 * comes out as a ragged field of square pixels instead of a gradient. A
 * little per-cell noise on top stops the 8x8 grid reading as a pattern.
 */
function ditherMask(w: number, h: number, cell: number, alpha: (f: number) => number) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h * 3));
  const ctx = c.getContext("2d");
  if (!ctx) return "none";
  ctx.fillStyle = "#000";
  const cols = Math.ceil(c.width / cell);
  const rows = Math.ceil(c.height / cell);
  for (let j = 0; j < rows; j++) {
    const a = alpha((j + 0.5) / rows);
    if (a <= 0) continue;
    if (a >= 1) {
      ctx.fillRect(0, j * cell, c.width, cell);
      continue;
    }
    for (let i = 0; i < cols; i++) {
      const t = (BAYER[j & 7][i & 7] + 0.5) / 64 * 0.82 + hash(i, j) * 0.18;
      if (t < a) ctx.fillRect(i * cell, j * cell, cell, cell);
    }
  }
  return `url("${c.toDataURL("image/png")}")`;
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/* The two profiles, measured off the reference: the reveal (new view above
   the edge, old below) and the colour band riding just ahead of it, with a
   long soft lead - the tint that arrives first - and a short tail. */
const REVEAL = (f: number) => 1 - smooth(0.39, 0.57, f);
const BAND = (f: number) =>
  f < 0.52 ? smooth(0.38, 0.52, f) : 1 - smooth(0.52, 0.76, f) * 0.94;

/* Slow gather, fast sweep, soft landing. */
const EASE = "cubic-bezier(0.6, 0, 0.25, 1)";

let sweepCount = 0;

export default function DitherThemeToggle({
  value,
  onChange,
  target,
  duration = 1500,
  cell = 8,
  className = "",
}: DitherThemeToggleProps) {
  const controlled = value !== undefined;
  const [own, setOwn] = useState(false);
  const dark = controlled ? (value as boolean) : own;

  const busy = useRef(false);
  const [pressed, setPressed] = useState(false);
  const selfRef = useRef<HTMLButtonElement>(null);

  const run = useCallback(() => {
    if (busy.current) return;

    const next = !dark;
    const commit = () => {
      if (!controlled) setOwn(next);
      onChange?.(next);
    };

    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => {
        ready: Promise<void>;
        finished: Promise<void>;
      };
    };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!doc.startViewTransition || reduced) {
      commit();
      return;
    }

    busy.current = true;
    const id = ++sweepCount;
    const el = target?.current ?? null;
    const surface = el ? `dtt-surface-${id}` : "root";
    const glowName = `dtt-glow-${id}`;
    const switchName = `dtt-switch-${id}`;
    const box = el
      ? el.getBoundingClientRect()
      : { left: 0, top: 0, width: innerWidth, height: innerHeight };

    /* The colour lives on its own element, fixed over the surface, so the
       hue stays tied to height while the mask carries the band down it. */
    const glow = document.createElement("div");
    const stops = next ? TO_DARK : TO_LIGHT;
    Object.assign(glow.style, {
      position: "fixed",
      left: `${box.left}px`,
      top: `${box.top}px`,
      width: `${box.width}px`,
      height: `${box.height}px`,
      pointerEvents: "none",
      zIndex: "2147483646",
      borderRadius: el ? getComputedStyle(el).borderRadius : "0",
      background: `linear-gradient(to bottom, ${stops.join(", ")})`,
      opacity: "0.9",
      viewTransitionName: glowName,
    } as unknown as CSSStyleDeclaration);

    if (el) el.style.viewTransitionName = surface;

    /* The switch is lifted out of the sweep onto its own layer, above it,
       with no mask: the snapshot of the new view is live, so the knob's
       spring plays at once instead of waiting behind the band for its turn
       to be revealed - by which time it would long since have landed. */
    const self = selfRef.current;
    if (self) self.style.viewTransitionName = switchName;

    /* The masks are static; only their position moves. Each mask is three
       surfaces tall and slides up through its window, so the edge enters
       above the top and leaves below the bottom.

         surface: opaque above the edge, clear below it - the new view
                  fills in from the top
         glow:    a band riding just ahead of that edge, with a long soft
                  lead (the tint that arrives first) and a short tail */
    const style = document.createElement("style");
    /* The masks are drawn once, at the surface's own size, so the cells
       stay square and crisp - scaled masks smear their edges. */
    const revealMask = ditherMask(box.width, box.height, cell, REVEAL);
    const bandMask = ditherMask(box.width, box.height, cell, BAND);

    const mask = (img: string) => `
      animation: none;
      mask-image: ${img};
      -webkit-mask-image: ${img};
      mask-size: 100% 300%;
      -webkit-mask-size: 100% 300%;
      mask-repeat: no-repeat;
      -webkit-mask-repeat: no-repeat;
      mask-position: 0 100%;
      -webkit-mask-position: 0 100%;`;
    style.textContent = `
      ::view-transition-old(${surface}) { animation: none; }
      ::view-transition-new(${surface}) {${mask(revealMask)} }
      ::view-transition-group(${glowName}) { animation: none; }
      ::view-transition-new(${glowName}) {${mask(bandMask)} }
      ${el ? "::view-transition-old(root), ::view-transition-new(root) { animation: none; }" : ""}
      ::view-transition-group(${switchName}) { animation: none; z-index: 2147483647; }
      ::view-transition-old(${switchName}) { animation: none; opacity: 0; }
      ::view-transition-new(${switchName}) { animation: none; }
    `;
    document.head.appendChild(style);

    const transition = doc.startViewTransition(() => {
      flushSync(commit);
      document.body.appendChild(glow);
    });

    const sweep = (pseudo: string) =>
      document.documentElement.animate(
        { maskPosition: ["0 100%", "0 0%"], webkitMaskPosition: ["0 100%", "0 0%"] } as Keyframe,
        { duration, easing: EASE, fill: "forwards", pseudoElement: pseudo }
      );

    transition.ready
      .then(() => {
        sweep(`::view-transition-new(${surface})`);
        sweep(`::view-transition-new(${glowName})`);
      })
      .catch(() => {});

    transition.finished.finally(() => {
      glow.remove();
      style.remove();
      if (el) el.style.viewTransitionName = "";
      if (self) self.style.viewTransitionName = "";
      busy.current = false;
    });
  }, [controlled, dark, onChange, target, duration, cell]);

  /* The knob's geometry, in px. Held, it widens by STRETCH and the extra
     width grows toward the far side, so an off knob reaches right and an on
     knob reaches left - which is what makes the real switch feel tactile. */
  const W = 51, H = 31, PAD = 2, KNOB = H - PAD * 2, STRETCH = 7;
  const width = KNOB + (pressed ? STRETCH : 0);
  const x = dark ? W - PAD - width : PAD;

  return (
    <button
      ref={selfRef}
      type="button"
      onClick={run}
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      onPointerCancel={() => setPressed(false)}
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      className={`dtt ${className}`.trim()}
      data-dark={dark ? "true" : "false"}
      style={{ width: W, height: H }}
    >
      <motion.span
        className="dtt-knob"
        aria-hidden="true"
        initial={false}
        animate={{ x, width }}
        transition={{ type: "spring", stiffness: 520, damping: 32, mass: 0.7 }}
        style={{ height: KNOB, top: PAD }}
      />
      <style>{css}</style>
    </button>
  );
}

const css = `
.dtt {
  position: relative;
  display: inline-block;
  padding: 0;
  border: 0;
  border-radius: 999px;
  /* iOS's own fill: a translucent grey, so the track reads darker than a
     light page and lighter than a dark one instead of matching either.
     The hairline keeps its edge on a page of almost the same tone. */
  background: rgba(120, 120, 128, 0.32);
  box-shadow: inset 0 0 0 1px rgba(120, 120, 128, 0.18);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 260ms cubic-bezier(.23, 1, .32, 1);
}
.dtt[data-dark='true'] { background: var(--component-accent, #4da3ff); box-shadow: none; }
.dtt:focus-visible { outline: 2px solid #0a84ff; outline-offset: 3px; }

.dtt-knob {
  position: absolute;
  left: 0;
  border-radius: 999px;
  background: #fff;
  box-shadow:
    0 3px 8px rgba(0,0,0,.15),
    0 3px 1px rgba(0,0,0,.06),
    0 0 0 .5px rgba(0,0,0,.04);
}

@media (prefers-reduced-motion: reduce) {
  .dtt { transition: none; }
}
`;

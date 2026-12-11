"use client";

import React, { useCallback, useId, useRef, useState } from "react";

/**
 * DitherThemeToggle — a light/dark switch whose change is dithered.
 *
 * The usual version of this control cross-fades, or wipes a circle out from
 * itself with a soft edge. This one has no soft edge: the outgoing theme is
 * held on a canvas over the surface and then punched away cell by cell, on an
 * ordered (Bayer) threshold, so the new theme arrives as a spreading field of
 * square pixels with a ragged front. The old theme is above and the new one is
 * already underneath — nothing re-renders mid-transition, which is why this
 * stays smooth on a page with real content on it.
 *
 *   <DitherThemeToggle onChange={(dark) => setDark(dark)} target={pageRef} />
 *
 * The control itself is an ordinary switch - a track, a knob, and one glyph
 * that goes from sun to moon in place. All of the character is in what the
 * click does, not in the switch.
 *
 * `target` is whatever should be covered while it changes: a ref to a panel,
 * or nothing at all, in which case the whole document is used. The control
 * itself is uncontrolled unless `value` is passed.
 *
 * Reduced motion gets the swap with no reveal: the field would be the whole
 * point of the animation, so there is nothing to soften — it just happens.
 *
 * The trade-off of doing it this way: for the length of the reveal the
 * surface is a flat sheet of its old colour, so its content is veiled rather
 * than visible underneath. Keeping the content would mean a real snapshot of
 * the old view (the View Transitions API), which is not everywhere yet and
 * cannot be scoped to one element; this works in every browser, on a panel or
 * on a whole page, and at 620ms the shutter is the effect rather than a wait.
 *
 * Colour: the sheet is filled with whatever the surface already is, read off
 * the element at the moment of the change, so the component brings no palette
 * with it - except the one thing it is for, the glow the leading edge burns
 * with, which is a prop and defaults to the reference's mint. That default is
 * the project's documented exception for this file (owner's instruction,
 * 2026-12-11); pass `glow` a grey and it is monochrome again.
 */

export interface DitherThemeToggleProps {
  /** Controlled state. Leave it out to let the toggle hold its own. */
  value?: boolean;
  /** Called with the new state, before the reveal finishes. */
  onChange?: (dark: boolean) => void;
  /** What gets covered while it changes. Defaults to the document. */
  target?: React.RefObject<HTMLElement | null>;
  /** Cell size in px. Bigger is chunkier. */
  cell?: number;
  /** Reveal duration in ms. Default 620. */
  duration?: number;
  /** The colour the leading edge burns with as it crosses. */
  glow?: string;
  className?: string;
}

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

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export default function DitherThemeToggle({
  value,
  onChange,
  target,
  cell = 7,
  duration = 760,
  glow = "#67e8d2",
  className = "",
}: DitherThemeToggleProps) {
  const controlled = value !== undefined;
  const [own, setOwn] = useState(false);
  const dark = controlled ? (value as boolean) : own;

  const buttonRef = useRef<HTMLButtonElement>(null);
  const busy = useRef(false);
  const titleId = useId();

  const run = useCallback(() => {
    if (busy.current) return;

    const host =
      target?.current ??
      (typeof document !== "undefined" ? document.documentElement : null);
    const button = buttonRef.current;
    if (!host || !button) return;

    const next = !dark;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const commit = () => {
      if (!controlled) setOwn(next);
      onChange?.(next);
    };

    if (reduced) {
      commit();
      return;
    }

    const box = host.getBoundingClientRect();
    const spot = button.getBoundingClientRect();

    /* The canvas holds the theme that is leaving: the colour the surface
       has right now, caught before anything changes. */
    const leaving = getComputedStyle(host).backgroundColor;

    const canvas = document.createElement("canvas");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.ceil(box.width);
    const h = Math.ceil(box.height);
    canvas.width = Math.ceil(w * dpr);
    canvas.height = Math.ceil(h * dpr);
    Object.assign(canvas.style, {
      position: "fixed",
      left: `${box.left}px`,
      top: `${box.top}px`,
      width: `${w}px`,
      height: `${h}px`,
      pointerEvents: "none",
      zIndex: "2147483646",
    } as CSSStyleDeclaration);

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      commit();
      return;
    }

    ctx.scale(dpr, dpr);
    ctx.fillStyle = leaving;
    ctx.fillRect(0, 0, w, h);
    document.body.appendChild(canvas);

    /* The new theme goes on underneath straight away, so the canvas is the
       only thing that moves from here. */
    commit();
    busy.current = true;

    /* The reveal starts at the control and has to reach the far corner. */
    const ox = spot.left + spot.width / 2 - box.left;
    const oy = spot.top + spot.height / 2 - box.top;
    const reach = Math.hypot(
      Math.max(ox, w - ox),
      Math.max(oy, h - oy)
    );

    const cols = Math.ceil(w / cell);
    const rows = Math.ceil(h / cell);
    const started = performance.now();

    /* The band the front burns in, and how far past the corner it has to
       travel for that band to clear the last cell. */
    const band = cell * 34;

    /* A critically damped spring rather than an ease: it leaves fast, then
       takes its time arriving, which is the movement the reference has. */
    const travel = (t: number) => 1 - Math.exp(-5.4 * t) * (1 + 5.4 * t);

    const rgb = (() => {
      const probe = document.createElement("canvas").getContext("2d");
      if (!probe) return "103,232,210";
      probe.fillStyle = glow;
      const hex = probe.fillStyle as string;
      if (hex.startsWith("#")) {
        const n = parseInt(hex.slice(1), 16);
        return `${n >> 16},${(n >> 8) & 255},${n & 255}`;
      }
      return hex.replace(/[^\d,.]/g, "").split(",").slice(0, 3).join(",");
    })();

    const step = (now: number) => {
      const t = Math.min(1, (now - started) / duration);
      const front = travel(t) * (reach + band);

      /* Redrawn from scratch each frame: the sheet, the cells punched out
         of it, and the burning edge laid over both. */
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = leaving;
      ctx.fillRect(0, 0, w, h);

      ctx.globalCompositeOperation = "destination-out";
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const x = i * cell;
          const y = j * cell;
          const d = Math.hypot(x + cell / 2 - ox, y + cell / 2 - oy);
          const edge = (front - d) / band;
          if (edge <= 0) continue;
          if (edge < 1 && BAYER[j & 7][i & 7] / 64 + hash(i, j) * 0.22 > edge) continue;
          ctx.fillRect(x, y, cell, cell);
        }
      }

      /* The edge itself: brightest in the middle of the band, dithered the
         same way, and thrown a little further out as a loose halo. */
      ctx.globalCompositeOperation = "source-over";
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const x = i * cell;
          const y = j * cell;
          const d = Math.hypot(x + cell / 2 - ox, y + cell / 2 - oy);
          const edge = (front - d) / band;
          if (edge <= -0.55 || edge >= 1.25) continue;
          const heat = Math.max(0, Math.sin(Math.PI * ((edge + 0.55) / 1.8)));
          const keep = heat * heat;
          if (BAYER[j & 7][i & 7] / 64 > keep) continue;
          ctx.fillStyle = `rgba(${rgb},${(0.2 + 0.75 * keep) * (1 - t * 0.35)})`;
          ctx.fillRect(x, y, cell, cell);
        }
      }

      if (t < 1) {
        requestAnimationFrame(step);
        return;
      }
      canvas.remove();
      busy.current = false;
    };

    requestAnimationFrame(step);
  }, [controlled, dark, onChange, target, cell, duration, glow]);

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={run}
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      className={`dtt ${className}`.trim()}
      data-dark={dark ? "true" : "false"}
    >
      <span className="dtt-knob" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none">
          <mask id={`${titleId}-bite`}>
            <rect width="24" height="24" fill="#fff" />
            <circle className="dtt-bite" cx="25" cy="3" r="8" fill="#000" />
          </mask>
          <circle
            className="dtt-disc"
            cx="12"
            cy="12"
            r="5"
            fill="currentColor"
            mask={`url(#${titleId}-bite)`}
          />
          <g
            className="dtt-rays"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M12 1.8v2.4M12 19.8v2.4M22.2 12h-2.4M4.2 12H1.8" />
            <path d="M19.2 4.8 17.5 6.5M6.5 17.5 4.8 19.2M19.2 19.2 17.5 17.5M6.5 6.5 4.8 4.8" />
          </g>
        </svg>
      </span>

      <style>{css}</style>
    </button>
  );
}

const css = `
.dtt {
  --dtt-ease: cubic-bezier(.23, 1, .32, 1);
  position: relative;
  display: inline-flex;
  align-items: center;
  width: 62px;
  height: 34px;
  padding: 3px;
  border: 0;
  border-radius: 999px;
  background: currentColor;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: opacity 180ms var(--dtt-ease);
  opacity: .14;
}
.dtt:hover { opacity: .2; }
.dtt:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; opacity: .22; }
.dtt:active .dtt-knob { width: 34px; }

/* The knob carries the page's own colour, so it reads as a hole punched
   in the track rather than as a part with a palette of its own. */
.dtt-knob {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 999px;
  background: var(--dtt-knob, #fff);
  color: #111;
  box-shadow: 0 1px 2px rgba(0,0,0,.18);
  transform: translateX(0);
  transition:
    transform 420ms var(--dtt-ease),
    width 220ms var(--dtt-ease),
    background-color 220ms var(--dtt-ease),
    color 220ms var(--dtt-ease);
}

.dtt[data-dark='true'] .dtt-knob {
  transform: translateX(28px);
  background: var(--dtt-knob, #111);
  color: #fff;
}

.dtt-disc,
.dtt-rays,
.dtt-bite { transition: all 380ms var(--dtt-ease); }

.dtt-rays { transform-origin: 12px 12px; }
.dtt[data-dark='false'] .dtt-rays { opacity: 1; transform: rotate(0deg); }
.dtt[data-dark='true'] .dtt-rays { opacity: 0; transform: rotate(-60deg); }
.dtt[data-dark='true'] .dtt-disc { r: 7; }
.dtt[data-dark='true'] .dtt-bite { cx: 18; cy: 5; }

@media (prefers-reduced-motion: reduce) {
  .dtt-knob, .dtt-disc, .dtt-rays, .dtt-bite { transition-duration: 1ms; }
}
`;

"use client";

import React, { useCallback, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";

/**
 * DitherThemeToggle — a light/dark switch with a sweeping reveal.
 *
 * Step one: an exact replica of the supplied recording, before any dither.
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
 * The control itself is an ordinary switch - a track, a knob, and one glyph
 * that goes from sun to moon in place.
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
  className?: string;
}

/* The band's colour, top to bottom, for each direction - sampled off the
   recording at the top, middle and bottom of the page as the band crossed. */
const TO_DARK = ["#d4e06a", "#a7dd8a", "#79cbb0", "#6aa6d4", "#4a5fb0"];
const TO_LIGHT = ["#58c9b8", "#5fa9cf", "#7b8fd8", "#9a82d8", "#b59be6"];

/* Slow gather, fast sweep, soft landing. */
const EASE = "cubic-bezier(0.6, 0, 0.25, 1)";

let sweepCount = 0;

export default function DitherThemeToggle({
  value,
  onChange,
  target,
  duration = 1500,
  className = "",
}: DitherThemeToggleProps) {
  const controlled = value !== undefined;
  const [own, setOwn] = useState(false);
  const dark = controlled ? (value as boolean) : own;

  const busy = useRef(false);
  const titleId = useId().replace(/[^a-zA-Z0-9]/g, "");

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
      opacity: "0.82",
      viewTransitionName: glowName,
    } as unknown as CSSStyleDeclaration);

    if (el) el.style.viewTransitionName = surface;

    /* The masks are static; only their position moves. Each mask is three
       surfaces tall and slides up through its window, so the edge enters
       above the top and leaves below the bottom.

         surface: opaque above the edge, clear below it - the new view
                  fills in from the top
         glow:    a band riding just ahead of that edge, with a long soft
                  lead (the tint that arrives first) and a short tail */
    const style = document.createElement("style");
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
      ::view-transition-new(${surface}) {${mask(
        "linear-gradient(to bottom, #000 0 41%, transparent 55% 100%)"
      )} }
      ::view-transition-group(${glowName}) { animation: none; }
      ::view-transition-new(${glowName}) {${mask(
        "linear-gradient(to bottom, transparent 0 40%, rgba(0,0,0,.85) 47%, #000 52%, rgba(0,0,0,.35) 62%, transparent 74% 100%)"
      )} }
      ${el ? "::view-transition-old(root), ::view-transition-new(root) { animation: none; }" : ""}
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
      busy.current = false;
    });
  }, [controlled, dark, onChange, target, duration]);

  return (
    <button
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
          <g className="dtt-rays" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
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

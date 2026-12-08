"use client";

/**
 * PixelStatus — chunky LED-matrix pixels. Low resolution, visible gaps, unlit
 * cells glow faintly, three brightness steps (off / mid / bright), and the
 * animation is stepped at a low frame rate for a retro feel. The label types
 * itself on and ends in a blinking block cursor.
 *
 * Monochrome (src/Agent.md): the mid step is a grey from the theme, not a hue.
 */

import React, { useEffect, useRef, useState } from "react";
import {
  FIELDS,
  MONO,
  STATUS_THEMES,
  StatusState,
  StatusTheme,
  hash,
  prepareCanvas,
  prefersReducedMotion,
  resolveColor,
} from "./status-core";

/* ---------------------------------- words --------------------------------- */

export const PIXEL_STATES = {
  booting: "thinking",
  scanning: "searching",
  parsing: "reading",
  downloading: "streaming",
  mapping: "planning",
  running: "executing",
  idling: "waiting",
  swapping: "syncing",
  sorting: "indexing",
  testing: "verifying",
  cleared: "done",
  crashed: "error",
} as const satisfies Record<string, StatusState>;

export type PixelState = keyof typeof PIXEL_STATES;

export const PIXEL_LABELS: Record<PixelState, string> = {
  booting: "Booting",
  scanning: "Scanning",
  parsing: "Parsing",
  downloading: "Downloading",
  mapping: "Mapping",
  running: "Running",
  idling: "Idling",
  swapping: "Swapping",
  sorting: "Sorting",
  testing: "Testing",
  cleared: "Cleared",
  crashed: "Crashed",
};

const PIXEL_TERMINAL: PixelState[] = ["cleared", "crashed"];

/* --------------------------------- glyph ---------------------------------- */

export type PixelGlyphProps = {
  state: PixelState;
  size?: number;
  /** cells per side — keep it low, this is the chunky one */
  resolution?: number;
  /** gap between cells as a fraction of a cell */
  gap?: number;
  /** frames per second — low = more retro */
  fps?: number;
  color?: string;
  accent?: string;
  /** opacity of unlit cells (0 to hide the grid) */
  ghost?: number;
  className?: string;
};

export function PixelGlyph({
  state,
  size = 18,
  resolution = 8,
  gap = 0.22,
  fps = 10,
  color = "#FFFFFF",
  accent = "#8A8A8A",
  ghost = 0.1,
  className,
}: PixelGlyphProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const { ctx, px } = prepareCanvas(canvas, size);
    if (!ctx) return;

    const inkHi = resolveColor(canvas, color);
    const inkLo = resolveColor(canvas, accent);
    const field = FIELDS[PIXEL_STATES[state]];
    const cell = px / resolution;
    const inset = (cell * gap) / 2;
    const still = prefersReducedMotion() || state === "cleared";
    const t0 = performance.now() - hash(size, resolution) * 700;
    let raf = 0;
    let lastFrame = -1;

    const draw = (now: number) => {
      const frame = Math.floor(((now - t0) / 1000) * fps);
      if (frame !== lastFrame) {
        lastFrame = frame;
        const t = frame / fps;
        const off = new Path2D();
        const lo = new Path2D();
        const hi = new Path2D();
        for (let j = 0; j < resolution; j++) {
          for (let i = 0; i < resolution; i++) {
            const x = ((i + 0.5) / resolution) * 2 - 1;
            const y = ((j + 0.5) / resolution) * 2 - 1;
            const v = field(x, y, t);
            const target = v < 0.3 ? off : v < 0.7 ? lo : hi;
            target.rect(
              i * cell + inset,
              j * cell + inset,
              cell - inset * 2,
              cell - inset * 2
            );
          }
        }
        ctx.clearRect(0, 0, px, px);
        if (ghost > 0) {
          ctx.globalAlpha = ghost;
          ctx.fillStyle = inkHi;
          ctx.fill(off);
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
  }, [state, size, resolution, gap, fps, color, accent, ghost]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={className}
      style={{ width: size, height: size, flexShrink: 0, display: "block" }}
    />
  );
}

/* ---------------------------- type-on label hook --------------------------- */

function useTypeOn(text: string, msPerChar = 45) {
  const [n, setN] = useState(text.length);
  useEffect(() => {
    if (prefersReducedMotion()) {
      setN(text.length);
      return;
    }
    setN(0);
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setN(i);
      if (i >= text.length) window.clearInterval(id);
    }, msPerChar);
    return () => window.clearInterval(id);
  }, [text, msPerChar]);
  return text.slice(0, n);
}

/* --------------------------------- status --------------------------------- */

export type PixelStatusProps = {
  state: PixelState;
  label?: string;
  theme?: StatusTheme;
  accent?: string;
  iconSize?: number;
  resolution?: number;
  className?: string;
  style?: React.CSSProperties;
};

export function PixelStatus({
  state,
  label,
  theme = "dark",
  accent,
  iconSize = 18,
  resolution = 8,
  className,
  style,
}: PixelStatusProps) {
  const c = STATUS_THEMES[theme];
  const mid = accent ?? c.accent;
  const terminal = PIXEL_TERMINAL.includes(state);
  const full = label ?? PIXEL_LABELS[state];
  const typed = useTypeOn(full);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={full}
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
      <PixelStyles />
      <PixelGlyph
        state={state}
        size={iconSize}
        resolution={resolution}
        color={c.fg}
        accent={mid}
      />
      <span
        aria-hidden
        style={{
          color: terminal ? c.fg : c.dim,
          fontWeight: terminal ? 600 : 400,
          whiteSpace: "pre",
        }}
      >
        {typed}
        {!terminal && <span className="ps-cursor" style={{ background: mid }} />}
      </span>
    </div>
  );
}

function PixelStyles() {
  return (
    <style>{`
      .ps-cursor {
        display: inline-block;
        width: 0.6em;
        height: 1em;
        margin-left: 3px;
        vertical-align: -0.12em;
        animation: ps-blink 1s steps(1) infinite;
      }
      @keyframes ps-blink { 50% { opacity: 0; } }
      @media (prefers-reduced-motion: reduce) { .ps-cursor { animation: none; } }
    `}</style>
  );
}

export default PixelStatus;

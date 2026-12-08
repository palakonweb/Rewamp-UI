"use client";

/**
 * DitherStatus — ordered (Bayer) dither, two inks: bright highlights and
 * mid-grey lower tones. The label carries a shimmer sweep and animated dots.
 *
 * Monochrome (src/Agent.md): the second ink is a grey step from the theme, not
 * a hue. Dither is a monochrome technique to begin with - tone is carried by
 * how densely cells are lit, so nothing is lost by dropping color.
 */

import React, { useEffect, useRef } from "react";
import {
  FIELDS,
  MONO,
  STATUS_THEMES,
  StatusState,
  StatusTheme,
  TAU,
  hash,
  prepareCanvas,
  prefersReducedMotion,
  resolveColor,
} from "./status-core";

/* ---------------------------------- words --------------------------------- */

export const DITHER_STATES = {
  thinking: "thinking",
  searching: "searching",
  reading: "reading",
  streaming: "streaming",
  planning: "planning",
  executing: "executing",
  waiting: "waiting",
  syncing: "syncing",
  indexing: "indexing",
  verifying: "verifying",
  done: "done",
  error: "error",
} as const satisfies Record<string, StatusState>;

export type DitherState = keyof typeof DITHER_STATES;

export const DITHER_LABELS: Record<DitherState, string> = {
  thinking: "Thinking",
  searching: "Searching",
  reading: "Reading",
  streaming: "Streaming",
  planning: "Planning",
  executing: "Executing",
  waiting: "Waiting",
  syncing: "Syncing",
  indexing: "Indexing",
  verifying: "Verifying",
  done: "Done",
  error: "Error",
};

const DITHER_TERMINAL: DitherState[] = ["done", "error"];

/* --------------------------------- glyph ---------------------------------- */

export type DitherMode = "bayer" | "halftone";

const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(
  (v) => (v + 0.5) / 16
);

export type DitherGlyphProps = {
  state: DitherState;
  size?: number;
  resolution?: number;
  mode?: DitherMode;
  color?: string;
  accent?: string;
  /** tone above which `color` is used instead of `accent` */
  accentSplit?: number;
  speed?: number;
  className?: string;
};

export function DitherGlyph({
  state,
  size = 18,
  resolution = 14,
  mode = "bayer",
  color = "#FFFFFF",
  accent = "#8A8A8A",
  accentSplit = 0.72,
  speed = 1,
  className,
}: DitherGlyphProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const { ctx, px } = prepareCanvas(canvas, size);
    if (!ctx) return;

    const inkHi = resolveColor(canvas, color);
    const inkLo = resolveColor(canvas, accent);
    const field = FIELDS[DITHER_STATES[state]];
    const cell = px / resolution;
    const still = prefersReducedMotion() || state === "done";
    const t0 = performance.now() - hash(resolution, size) * 900;
    let raf = 0;

    const draw = (now: number) => {
      const t = ((now - t0) / 1000) * speed;
      const hi = new Path2D();
      const lo = new Path2D();
      for (let j = 0; j < resolution; j++) {
        for (let i = 0; i < resolution; i++) {
          const x = ((i + 0.5) / resolution) * 2 - 1;
          const y = ((j + 0.5) / resolution) * 2 - 1;
          const v = field(x, y, t);
          const path = v >= accentSplit ? hi : lo;
          if (mode === "halftone") {
            const q = Math.round(v * 4) / 4;
            if (q <= 0) continue;
            const r = (cell / 2) * Math.sqrt(q) * 0.95;
            const cx = (i + 0.5) * cell;
            const cy = (j + 0.5) * cell;
            path.moveTo(cx + r, cy);
            path.arc(cx, cy, r, 0, TAU);
          } else if (v > BAYER4[(j & 3) * 4 + (i & 3)]) {
            path.rect(
              Math.round(i * cell),
              Math.round(j * cell),
              Math.ceil(cell),
              Math.ceil(cell)
            );
          }
        }
      }
      ctx.clearRect(0, 0, px, px);
      ctx.fillStyle = inkLo;
      ctx.fill(lo);
      ctx.fillStyle = inkHi;
      ctx.fill(hi);
      if (!still) raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [state, size, resolution, mode, color, accent, accentSplit, speed]);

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

export type DitherStatusProps = {
  state: DitherState;
  label?: string;
  theme?: StatusTheme;
  accent?: string;
  mode?: DitherMode;
  iconSize?: number;
  className?: string;
  style?: React.CSSProperties;
};

export function DitherStatus({
  state,
  label,
  theme = "dark",
  accent,
  mode = "bayer",
  iconSize = 18,
  className,
  style,
}: DitherStatusProps) {
  const c = STATUS_THEMES[theme];
  const mid = accent ?? c.accent;
  const terminal = DITHER_TERMINAL.includes(state);
  const text = label ?? DITHER_LABELS[state];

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
      <DitherStyles />
      <DitherGlyph
        state={state}
        size={iconSize}
        mode={mode}
        color={c.fg}
        accent={mid}
      />
      {terminal ? (
        <span style={{ color: c.fg, fontWeight: 600 }}>{text}</span>
      ) : (
        <span
          className="ds-shimmer"
          style={
            {
              "--ds-dim": c.dim,
              "--ds-fg": c.fg,
              "--ds-accent": mid,
            } as React.CSSProperties
          }
        >
          {text}
          <span className="ds-dots" />
        </span>
      )}
    </div>
  );
}

function DitherStyles() {
  return (
    <style>{`
      .ds-shimmer {
        background: linear-gradient(90deg,
          var(--ds-dim) 0%, var(--ds-dim) 38%, var(--ds-accent) 45%,
          var(--ds-fg) 50%, var(--ds-accent) 55%, var(--ds-dim) 62%, var(--ds-dim) 100%);
        background-size: 300% 100%;
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        animation: ds-sweep 2.4s linear infinite;
      }
      .ds-dots { display: inline-block; width: 2ch; text-align: left; }
      .ds-dots::after { content: ".."; animation: ds-dots 1.2s steps(1) infinite; }
      @keyframes ds-sweep { from { background-position: 100% 0; } to { background-position: 0% 0; } }
      @keyframes ds-dots { 0% { content: ""; } 25% { content: "."; } 50% { content: ".."; } }
      @media (prefers-reduced-motion: reduce) {
        .ds-shimmer { animation: none; color: var(--ds-fg); }
        .ds-dots::after { animation: none; }
      }
    `}</style>
  );
}

export default DitherStatus;

"use client";

/**
 * NoiseStatus — film-grain stochastic dither. Fine resolution, thresholds
 * re-rolled every frame so the shape "boils"; the brightest grains print in
 * the highlight ink, the rest in the mid-grey. Label letters flicker
 * individually like a weak signal.
 *
 * Monochrome (src/Agent.md): both inks are grey steps from the theme.
 */

import React, { useEffect, useMemo, useRef } from "react";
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

export const NOISE_STATES = {
  dreaming: "thinking",
  tuning: "searching",
  absorbing: "reading",
  flowing: "streaming",
  charting: "planning",
  weaving: "executing",
  breathing: "waiting",
  aligning: "syncing",
  shuffling: "indexing",
  confirming: "verifying",
  settled: "done",
  static: "error",
} as const satisfies Record<string, StatusState>;

export type NoiseState = keyof typeof NOISE_STATES;

export const NOISE_LABELS: Record<NoiseState, string> = {
  dreaming: "Dreaming",
  tuning: "Tuning",
  absorbing: "Absorbing",
  flowing: "Flowing",
  charting: "Charting",
  weaving: "Weaving",
  breathing: "Breathing",
  aligning: "Aligning",
  shuffling: "Shuffling",
  confirming: "Confirming",
  settled: "Settled",
  static: "Static",
};

const NOISE_TERMINAL: NoiseState[] = ["settled", "static"];

/* --------------------------------- glyph ---------------------------------- */

export type NoiseGlyphProps = {
  state: NoiseState;
  size?: number;
  /** cells per side — high, this is the fine-grain one */
  resolution?: number;
  /** grain refresh rate */
  fps?: number;
  /** 0 = smooth (blue-noise-ish), 1 = fully random each frame */
  grain?: number;
  color?: string;
  accent?: string;
  className?: string;
};

export function NoiseGlyph({
  state,
  size = 18,
  resolution = 24,
  fps = 24,
  grain = 0.85,
  color = "#FFFFFF",
  accent = "#8A8A8A",
  className,
}: NoiseGlyphProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const { ctx, px } = prepareCanvas(canvas, size);
    if (!ctx) return;

    const inkHi = resolveColor(canvas, color);
    const inkLo = resolveColor(canvas, accent);
    const field = FIELDS[NOISE_STATES[state]];
    const cell = px / resolution;
    const settled = state === "settled";
    const reduce = prefersReducedMotion();
    const t0 = performance.now() - hash(size, resolution, 2) * 900;
    let raf = 0;
    let lastFrame = -1;

    const draw = (now: number) => {
      const secs = (now - t0) / 1000;
      const frame = Math.floor(secs * fps);
      if (frame !== lastFrame) {
        lastFrame = frame;
        // settled glyphs keep a calm, slow grain instead of freezing
        const seed = settled ? Math.floor(frame / 6) : frame;
        const hi = new Path2D();
        const lo = new Path2D();
        for (let j = 0; j < resolution; j++) {
          for (let i = 0; i < resolution; i++) {
            const x = ((i + 0.5) / resolution) * 2 - 1;
            const y = ((j + 0.5) / resolution) * 2 - 1;
            const v = field(x, y, secs);
            const fixed = hash(i, j, 0.37);
            const live = hash(i, j, seed * 0.013 + 1.1);
            const th = fixed * (1 - grain) + live * grain;
            if (v <= th) continue;
            // brighter tone → higher chance the grain prints in the highlight
            const bright = hash(j, i, seed * 0.029 + 3.3) < (v - 0.45) * 1.6;
            (bright ? hi : lo).rect(
              Math.round(i * cell),
              Math.round(j * cell),
              Math.ceil(cell),
              Math.ceil(cell)
            );
          }
        }
        ctx.clearRect(0, 0, px, px);
        ctx.fillStyle = inkLo;
        ctx.fill(lo);
        ctx.fillStyle = inkHi;
        ctx.fill(hi);
      }
      if (!reduce) raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [state, size, resolution, fps, grain, color, accent]);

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

export type NoiseStatusProps = {
  state: NoiseState;
  label?: string;
  theme?: StatusTheme;
  accent?: string;
  iconSize?: number;
  className?: string;
  style?: React.CSSProperties;
};

export function NoiseStatus({
  state,
  label,
  theme = "dark",
  accent,
  iconSize = 18,
  className,
  style,
}: NoiseStatusProps) {
  const c = STATUS_THEMES[theme];
  const mid = accent ?? c.accent;
  const terminal = NOISE_TERMINAL.includes(state);
  const text = label ?? NOISE_LABELS[state];

  // per-letter flicker timing, stable per label
  const letters = useMemo(
    () =>
      Array.from(text).map((ch, i) => ({
        ch,
        delay: -(hash(i, text.length, 5) * 3).toFixed(2),
        dur: (1.6 + hash(i, text.length, 9) * 2.4).toFixed(2),
      })),
    [text]
  );

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={text}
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
      <NoiseStyles />
      <NoiseGlyph state={state} size={iconSize} color={c.fg} accent={mid} />
      {terminal ? (
        <span style={{ color: c.fg, fontWeight: 600 }}>{text}</span>
      ) : (
        <span
          aria-hidden
          style={
            {
              "--ns-dim": c.dim,
              "--ns-fg": c.fg,
              "--ns-accent": mid,
              whiteSpace: "pre",
            } as React.CSSProperties
          }
        >
          {letters.map((l, i) => (
            <span
              key={i}
              className="ns-ch"
              style={{
                animationDelay: `${l.delay}s`,
                animationDuration: `${l.dur}s`,
              }}
            >
              {l.ch}
            </span>
          ))}
          <span className="ns-tail">…</span>
        </span>
      )}
    </div>
  );
}

function NoiseStyles() {
  return (
    <style>{`
      .ns-ch { color: var(--ns-dim); animation: ns-flicker 2.4s steps(1) infinite; }
      .ns-tail { color: var(--ns-accent); margin-left: 2px; animation: ns-fade 1.4s ease-in-out infinite; }
      @keyframes ns-flicker {
        0%   { color: var(--ns-dim); opacity: 1; }
        6%   { color: var(--ns-fg); }
        9%   { color: var(--ns-accent); opacity: 0.6; }
        12%  { color: var(--ns-dim); opacity: 1; }
        55%  { opacity: 0.35; }
        57%  { opacity: 1; }
      }
      @keyframes ns-fade { 50% { opacity: 0.25; } }
      @media (prefers-reduced-motion: reduce) {
        .ns-ch, .ns-tail { animation: none; }
      }
    `}</style>
  );
}

export default NoiseStatus;

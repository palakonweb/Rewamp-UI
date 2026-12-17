"use client";
import * as React from "react";

export interface HalftoneDotCursorProps {
  children?: React.ReactNode;
  spacing?: number;
  maxDotRadius?: number;
  minDotRadius?: number;
  influenceRadius?: number;
  trailLifetime?: number;
  color?: string | null;
  darkColor?: string;
  lightColor?: string;
  backgroundColor?: string;
  className?: string;
  style?: React.CSSProperties;
  shape?: "dot" | "pixel";
  fullscreen?: boolean;
  disabled?: boolean;
  /** A value of 0 produces a smooth halftone. 1 gives pronounced ordered dithering. */
  dither?: number;
  /** Motion-driven silver highlights, 0–1. */
  shimmer?: number;
}

const matrix = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const clamp = (x: number) => Math.max(0, Math.min(1, x));
type Dot = {
  x: number;
  y: number;
  phase: number;
  end: number;
  hold: number;
  sheen: number;
  size: number;
};
type Position = { x: number; y: number };
function field(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  step: number,
  range: number,
  life: number,
  low: number,
  high: number,
  grain: number,
  square: boolean,
  shimmer = 0.9,
) {
  const cells = new Map<number, Dot>(),
    cols = Math.ceil(width / step) + 1;
  const x0 = (width % step) / 2,
    y0 = (height % step) / 2;
  let head: Position | null = null,
    previous = 0,
    travel = 0;
  // Paint a capsule, not a queue of overlapping stamps. Segment subdivision
  // keeps each search local even on long diagonal strokes.
  function paint(a: Position, b: Position, now: number, stationary = false) {
    const dx = b.x - a.x,
      dy = b.y - a.y,
      sq = dx * dx + dy * dy;
    const left = Math.max(
        0,
        Math.ceil((Math.min(a.x, b.x) - range - x0) / step),
      ),
      right = Math.min(
        cols - 1,
        Math.floor((Math.max(a.x, b.x) + range - x0) / step),
      );
    const top = Math.max(
        0,
        Math.ceil((Math.min(a.y, b.y) - range - y0) / step),
      ),
      bottom = Math.floor(
        (Math.min(height, Math.max(a.y, b.y) + range) - y0) / step,
      );
    for (let j = top; j <= bottom; j++)
      for (let i = left; i <= right; i++) {
        const x = x0 + i * step,
          y = y0 + j * step,
          t = sq ? clamp(((x - a.x) * dx + (y - a.y) * dy) / sq) : 0;
        const dist = Math.hypot(x - a.x - t * dx, y - a.y - t * dy) / range;
        if (dist >= 1) continue;
        const id = j * cols + i;
        let dot = cells.get(id);
        if (!dot) {
          dot = {
            x,
            y,
            phase: (matrix[(j % 4) * 4 + (i % 4)] + 0.5) / 16,
            end: 0,
            hold: 0,
            sheen: 0,
            size: 0,
          };
          cells.set(id, dot);
        }
        const force = 1 - dist * dist * (3 - 2 * dist);
        if (stationary) dot.hold = force;
        else dot.end = Math.max(dot.end, now + life * Math.sqrt(force));
      }
  }
  function move(next: Position | null, now: number) {
    if (head && next && Math.hypot(next.x - head.x, next.y - head.y) < 0.65)
      return false;
    // Keep hover independent of fading strokes. A stationary stamp never expires.
    if (head) {
      for (const dot of cells.values()) {
        if (dot.hold > 0) {
          dot.end = Math.max(dot.end, now + life * Math.sqrt(dot.hold));
          dot.hold = 0;
        }
      }
      if (next) {
        const dx = next.x - head.x,
          dy = next.y - head.y,
          dist = Math.hypot(dx, dy);
        travel += dist;
        const count = Math.max(1, Math.ceil(dist / range));
        let a = head;
        for (let k = 1; k <= count; k++) {
          const n = {
            x: head.x + (dx * k) / count,
            y: head.y + (dy * k) / count,
          };
          paint(a, n, now);
          a = n;
        }
      }
    }
    if (next) paint(next, next, now, true);
    head = next;
    return true;
  }
  function frame(now: number, reduced = false) {
    const dt = Math.min(60, Math.max(1, now - previous));
    previous = now;
    let animate = false;
    ctx.clearRect(0, 0, width, height);
    for (const [id, dot] of cells) {
      const remaining = reduced ? 0 : clamp((dot.end - now) / life);
      const intensity = Math.max(dot.hold, remaining * remaining);
      const ordered = clamp(
        (intensity - (dot.phase - 0.48) * grain * 0.66) * 1.13,
      );
      const coverage = clamp((intensity - 0.009) * 9);
      const target = coverage * Math.pow(ordered, 0.65);
      // The light moves with distance traveled, never with wall-clock time.
      const angle = (dot.x * 0.78 + dot.y * 0.52 - travel * 0.52) / step;
      const ridge =
        (0.5 + 0.5 * Math.cos(angle * 0.32 + dot.phase * 0.84)) ** 5;
      const sparkle =
        (0.5 + 0.5 * Math.cos(angle * 0.52 + dot.phase * 21)) ** 10;
      const shine = reduced ? 0 : shimmer * (0.68 * ridge + 0.32 * sparkle);
      const approach = (v: number, to: number, ms: number) => {
        const value = reduced ? to : v + (to - v) * (1 - Math.exp(-dt / ms));
        return Math.abs(to - value) < 0.001 ? to : value;
      };
      dot.size = approach(dot.size, target, target > dot.size ? 29 : 51);
      dot.sheen = approach(dot.sheen, shine, 48);
      if (dot.size === 0 && target === 0) {
        cells.delete(id);
        continue;
      }
      if (dot.size !== target || dot.sheen !== shine || intensity > dot.hold)
        animate = true;
      const r =
        (low + (high - low) * dot.size) *
        (1 - 0.16 * shimmer + 0.16 * dot.sheen);
      ctx.globalAlpha =
        clamp(dot.size * 1.68) * (1 - 0.52 * shimmer + 0.52 * dot.sheen);
      if (dot.sheen > 0.47) {
        ctx.shadowColor = String(ctx.fillStyle);
        ctx.shadowBlur = (dot.sheen - 0.47) * step * 1.8 * ctx.getTransform().a;
      }
      if (square) ctx.fillRect(dot.x - r, dot.y - r, r * 2, r * 2);
      else {
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (dot.sheen > 0.47) ctx.shadowBlur = 0;
    }
    ctx.globalAlpha = 1;
    return animate;
  }
  return {
    move,
    frame,
    clear() {
      cells.clear();
      head = null;
    },
  };
}

export default function HalftoneDotCursor({
  children,
  spacing = 8,
  maxDotRadius = 3.72,
  minDotRadius = 0.45,
  influenceRadius = 76,
  trailLifetime = 970,
  color = null,
  darkColor = "#ffffff",
  lightColor = "#000000",
  backgroundColor = "transparent",
  className = "",
  style,
  shape = "dot",
  fullscreen = false,
  disabled = false,
  dither = 1,
  shimmer = 0.9,
}: HalftoneDotCursorProps) {
  const container = React.useRef<HTMLDivElement>(null),
    ref = React.useRef<HTMLCanvasElement>(null);
  React.useEffect(() => {
    const canvas = ref.current!,
      host = container.current!,
      ctx = canvas.getContext("2d");
    if (!ctx || disabled) return;
    const target: HTMLElement = fullscreen ? document.documentElement : host;
    const media = matchMedia("(prefers-color-scheme: dark)"),
      motion = matchMedia("(prefers-reduced-motion: reduce)");
    let engine: ReturnType<typeof field>,
      raf = 0,
      disposed = false,
      width = 0,
      height = 0,
      dpr = 1;
    function draw(now: number) {
      raf = 0;
      if (disposed || document.hidden || !engine) return;
      if (engine.frame(now, motion.matches)) schedule();
    }
    function schedule() {
      if (!raf && !disposed) raf = requestAnimationFrame(draw);
    }
    function recolor() {
      const owner = host.closest<HTMLElement>(
        '[data-theme="light"],[data-theme="dark"],.light,.dark',
      );
      const dark = owner
        ? owner.dataset.theme
          ? owner.dataset.theme === "dark"
          : owner.classList.contains("dark")
        : media.matches;
      ctx!.fillStyle = color || (dark ? darkColor : lightColor);
      schedule();
    }
    function reset() {
      if (
        engine &&
        width === canvas.clientWidth &&
        height === canvas.clientHeight &&
        dpr === Math.min(devicePixelRatio || 1, 2)
      )
        return;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const step = Math.max(2, spacing),
        high = Math.min(step * 0.49, Math.max(0, maxDotRadius));
      engine = field(
        ctx!,
        width,
        height,
        step,
        Math.max(step, influenceRadius),
        Math.max(60, trailLifetime),
        Math.max(0, Math.min(high, minDotRadius)),
        high,
        clamp(dither),
        shape === "pixel",
        clamp(shimmer),
      );
      recolor();
    }
    function point(e: PointerEvent) {
      if (!e.isPrimary || !width || !height) return;
      const b = canvas.getBoundingClientRect();
      if (!b.width || !b.height) return;
      if (
        engine.move(
          {
            x: ((e.clientX - b.left) * width) / b.width,
            y: ((e.clientY - b.top) * height) / b.height,
          },
          performance.now(),
        )
      )
        schedule();
    }
    function leave() {
      if (motion.matches) engine.clear();
      else engine.move(null, performance.now());
      schedule();
    }
    function release(e: PointerEvent) {
      if (e.pointerType !== "mouse") leave();
    }
    function clear() {
      engine.clear();
      schedule();
    }
    const obs = new ResizeObserver(reset);
    obs.observe(canvas);
    const theme = new MutationObserver(recolor);
    if (!color)
      for (let node: HTMLElement | null = host; node; node = node.parentElement)
        theme.observe(node, {
          attributes: true,
          attributeFilter: ["class", "data-theme"],
        });
    reset();
    target.addEventListener("pointerenter", point);
    target.addEventListener("pointerdown", point);
    target.addEventListener("pointermove", point);
    target.addEventListener("pointerleave", leave);
    target.addEventListener("pointercancel", leave);
    target.addEventListener("pointerup", release);
    window.addEventListener("blur", leave);
    window.addEventListener("resize", reset);
    document.addEventListener("visibilitychange", clear);
    media.addEventListener("change", recolor);
    motion.addEventListener("change", clear);
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      obs.disconnect();
      theme.disconnect();
      ctx.clearRect(0, 0, width, height);
      target.removeEventListener("pointerenter", point);
      target.removeEventListener("pointerdown", point);
      target.removeEventListener("pointermove", point);
      target.removeEventListener("pointerleave", leave);
      target.removeEventListener("pointercancel", leave);
      target.removeEventListener("pointerup", release);
      window.removeEventListener("blur", leave);
      window.removeEventListener("resize", reset);
      document.removeEventListener("visibilitychange", clear);
      media.removeEventListener("change", recolor);
      motion.removeEventListener("change", clear);
    };
  }, [
    spacing,
    maxDotRadius,
    minDotRadius,
    influenceRadius,
    trailLifetime,
    color,
    darkColor,
    lightColor,
    shape,
    fullscreen,
    disabled,
    dither,
    shimmer,
  ]);
  return (
    <div
      ref={container}
      className={className}
      style={{ position: "relative", backgroundColor, ...style }}
    >
      <canvas
        ref={ref}
        aria-hidden="true"
        style={{
          position: fullscreen ? "fixed" : "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />
      {children != null && (
        <div
          style={{
            position: "relative",
            zIndex: 2,
            width: "100%",
            height: "100%",
          }}
        >
          {children}
        </div>
      )}
    </div>
  );
}

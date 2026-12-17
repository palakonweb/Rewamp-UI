"use client";
import * as React from "react";
export const ditherLoaderVariants = [
  "chip",
  "terminal",
  "code",
  "database",
  "pulse",
  "matrix",
  "download",
  "binary",
  "radar",
] as const;
export type DitherLoaderVariant = (typeof ditherLoaderVariants)[number];
export interface DitherLoaderProps {
  variant?: DitherLoaderVariant;
  size?: number | string;
  /** Use 1 for normal speed or 0 for a static frame. */
  speed?: number;
  /** Two 24-bit RGB colors, for example [0x2563eb, 0x67e8f9]. */
  colors?: readonly [number, number];
  /** Pass an empty label to hide decorative instances from assistive technology. */
  label?: string;
  className?: string;
  style?: React.CSSProperties;
}
const { hypot: H, sin: S, cos: C, abs: A, max: M, min: m, pow: P } = Math;
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const palettes = [
  [0x195aff, 0x36d7fc],
  [0x008566, 0xb8dc16],
  [0x5b2aef, 0xcf6dff],
  [0xff5120, 0xffac24],
  [0xec1290, 0xff8335],
  [0x1876ff, 0x64f6ff],
  [0x009b92, 0x95e224],
  [0x7b39fa, 0xff8fff],
  [0xf41645, 0xff89a0],
] as const;
const clamp = (v: number) => m(1, M(0, v));
const mix = (x: number, y: number, u: number) => x + (y - x) * u;

function box(x: number, y: number, w: number, h: number, r = 0) {
  const a = A(x) - w + r,
    b = A(y) - h + r;
  return H(M(0, a), M(0, b)) + m(M(a, b), 0) - r;
}
function segment(
  x: number,
  y: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
) {
  const u = x2 - x1,
    v = y2 - y1,
    k = clamp(((x - x1) * u + (y - y1) * v) / (u * u + v * v));
  return H(x - x1 - u * k, y - y1 - v * k);
}
// Each icon is a signed distance field in a two-unit square.
function field(variant: DitherLoaderVariant, t: number) {
  const c = C(t * 2),
    s = S(t * 2),
    beat = S(t * 3);
  const b = (1 + beat) * 0.5;
  return (x: number, y: number) => {
    const r = H(x, y),
      X = A(x),
      Y = A(y);
    switch (variant) {
      case "chip": {
        const pin = (u: number, v: number) =>
          box(
            u - 0.667,
            Math.abs(v - 0.31) - 0.155,
            0.117 + 0.055 * beat,
            0.055,
          );
        return m(
          A(box(x, y, 0.485, 0.485, 0.085)) - 0.067,
          box(x, y, 0.19 + 0.065 * beat, 0.19 + 0.065 * beat, 0.04),
          pin(X, Y),
          pin(Y, X),
        );
      }
      case "terminal": {
        const caret = segment(x, Y, -0.57, 0.46, -0.086, 0) - 0.099;
        return m(caret, box(x - 0.42, y - 0.38, 0.34, 0.04 + 0.056 * b, 0.03));
      }
      case "code":
        return m(
          segment(X, Y, 0.49 + 0.055 * beat, 0.34, 0.81 + 0.055 * beat, 0) -
            0.084,
          segment(x, y, 0.165, -0.56, -0.165, 0.56) - 0.073,
        );
      case "database": {
        const gap = 0.43 + 0.045 * beat;
        const top = H(x * 0.32, y + gap) - 0.205;
        const row = (v: number) =>
          M(H(x * 0.32, v) - 0.205, 0.215 - H(x * 0.32, v + 0.34), -v - 0.06);
        return m(top, row(y), row(y - gap));
      }
      case "pulse": {
        const i = Math.round(x / 0.245);
        return A(i) > 3
          ? 1
          : box(
              x - i * 0.245,
              y,
              0.076,
              0.15 + 0.51 * P(0.5 + 0.5 * S(4 * t - i * 1.06), 1.7),
              0.07,
            );
      }
      case "matrix": {
        const i = Math.round(x / 0.39 - 0.5) + 0.5,
          j = Math.round(y / 0.39 - 0.5) + 0.5;
        if (M(A(i), A(j)) > 1.5) return 1;
        const radius =
          0.05 + 0.102 * (0.5 + 0.5 * C(3 * t - i * 1.63 - j * 2.25));
        return box(x - 0.39 * i, y - 0.39 * j, radius, radius, 0.024);
      }
      case "download": {
        const v = y - 0.112 * beat;
        return m(
          segment(x, v, 0, -0.686, 0, 0.255) - 0.09,
          segment(X, v, 0, 0.268, 0.372, -0.097) - 0.095,
          box(x, y - 0.619, 0.615, 0.079, 0.055),
        );
      }
      case "binary": {
        const pos = x - 0.37;
        return m(
          A(box(x + 0.36, y + 0.08 * beat, 0.23, 0.471, 0.19)) - 0.079,
          box(pos, y - 0.08 * beat, 0.085, 0.55, 0.04),
          segment(pos, y - 0.08 * beat, -0.19, -0.31, 0, -0.47) - 0.079,
        );
      }
      case "radar": {
        const u = x * c + y * s,
          v = -x * s + y * c;
        return m(
          A(r - 0.71) - 0.05,
          A(r - 0.375) - 0.046,
          r - 0.127,
          box(u - 0.366, v, 0.366, 0.061),
          H(x - 0.38, y + 0.351) - 0.09 - 0.037 * beat,
        );
      }
    }
  };
}
function paint(
  img: ImageData,
  variant: DitherLoaderVariant,
  t: number,
  colors: readonly [number, number],
) {
  const n = img.width,
    d = field(variant, t),
    pixels = img.data;
  pixels.fill(0);
  const [lo, hi] = colors,
    rgb = (hex: number) => [hex >> 16, (hex >> 8) & 255, hex & 255],
    base = rgb(lo),
    end = rgb(hi);
  for (let j = 0, k = 0; j < n; j++)
    for (let i = 0; i < n; i++, k += 4) {
      const x = ((i + 0.5) * 2) / n - 1,
        y = ((j + 0.5) * 2) / n - 1,
        z = d(x, y);
      if (z > 0.058) continue;
      let hue = clamp(0.49 + y * 0.42 + x * 0.24 + 0.16 * S(t * 3 + x * 5)),
        light = 0,
        dark = 1,
        alpha = 1;
      const threshold = (bayer[(j % 4) * 4 + (i % 4)] + 0.5) / 16;
      const sweep = 0.5 + 0.5 * C(5 * x + 3 * y - t * 3);
      if (clamp(0.55 - z * 10) * (0.69 + 0.36 * sweep) < threshold) continue;
      hue = Math.round(clamp(hue + 0.22 * (threshold - 0.5)) * 4) / 4;
      light = threshold < 0.15 && sweep > 0.75 ? 0.28 : 0;
      for (let ch = 0; ch < 3; ch++)
        pixels[k + ch] = mix(mix(base[ch], end[ch], hue) * dark, 255, light);
      pixels[k + 3] = alpha * 255;
    }
}
export function DitherLoader({
  variant = "chip",
  size = 48,
  speed = 1,
  colors,
  label = "Loading",
  className,
  style,
}: DitherLoaderProps) {
  const ref = React.useRef<HTMLCanvasElement>(null);
  const [lo, hi] = colors ?? palettes[ditherLoaderVariants.indexOf(variant)];
  const n = 44;
  React.useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext("2d");
    if (!ctx) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const frameData = ctx.createImageData(n, n);
    let frame = 0,
      last = -100,
      visible = true,
      disposed = false;
    function tick(now: number) {
      if (!visible || disposed || document.hidden) return;
      if (now - last >= 32) {
        paint(
          frameData,
          variant,
          media.matches || !speed ? 0.65 : now * 0.001 * speed,
          [lo, hi],
        );
        ctx!.putImageData(frameData, 0, 0);
        last = now;
      }
      if (!media.matches && speed) frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      last = -100;
      tick(performance.now());
    }
    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            sync();
          });
    observer?.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    media.addEventListener("change", sync);
    sync();
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer?.disconnect();
      media.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [variant, lo, hi, n, speed]);
  return (
    <canvas
      width={n}
      height={n}
      ref={ref}
      className={className}
      role={label ? "status" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      style={{
        display: "inline-block",
        verticalAlign: "middle",
        width: size,
        height: "auto",
        aspectRatio: "1",
        imageRendering: "pixelated",
        ...style,
      }}
    />
  );
}
export default DitherLoader;

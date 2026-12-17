"use client";
import * as React from "react";
export const glassLoaderVariants = [
  "cloud",
  "layers",
  "signal",
  "toggle",
  "network",
  "power",
  "link",
  "wifi",
  "command",
] as const;
export type GlassLoaderVariant = (typeof glassLoaderVariants)[number];
export interface GlassLoaderProps {
  variant?: GlassLoaderVariant;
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
const palettes = [
  [0x1876ff, 0x64f6ff],
  [0x7b39fa, 0xff8fff],
  [0x00ad73, 0xb4fc65],
  [0xf85283, 0xffbb57],
  [0x195aff, 0x36d7fc],
  [0xf41645, 0xff89a0],
  [0xff5120, 0xffac24],
  [0x853ef6, 0xff93ed],
  [0x009b92, 0x95e224],
] as const;
const clamp = (v: number) => m(1, M(0, v));
const mix = (x: number, y: number, u: number) => x + (y - x) * u;
const smooth = (a: number, b: number, k = 0.19) =>
  m(a, b) - P(M(k - A(a - b), 0), 2) / 4 / k;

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
function field(variant: GlassLoaderVariant, t: number) {
  const c = C(t * 2),
    s = S(t * 2),
    beat = S(t * 3);

  return (x: number, y: number) => {
    const r = H(x, y),
      X = A(x),
      Y = A(y);
    switch (variant) {
      case "cloud": {
        const v = y - 0.075 * beat;
        return smooth(
          smooth(
            H(x + 0.414, v - 0.109) - 0.305,
            H(x + 0.045, v + 0.085) - 0.5,
            0.105,
          ),
          H(x - 0.4, v - 0.085) - 0.337,
          0.12,
        );
      }
      case "layers": {
        const gap = 0.402 + 0.072 * beat;
        const row = (v: number) => segment(X, v, 0, 0.25, 0.65, -0.064) - 0.094;
        return m(
          (X * 0.47 + A(y + gap) - 0.323) * 0.902 - 0.068,
          row(y),
          row(y - gap),
        );
      }
      case "signal": {
        const i = Math.round(x / 0.425);
        const h = 0.165 + 0.397 * (0.5 + 0.5 * S(3 * t - 1.22 * i));
        return A(i) > 1 ? 1 : box(x - 0.425 * i, y - 0.583 + h, 0.155, h, 0.15);
      }
      case "toggle": {
        return m(
          A(box(x, y, 0.7, 0.417, 0.417)) - 0.098,
          H(x - 0.283 * S(t * 2), y) - 0.241,
        );
      }
      case "network": {
        const u = x * c + y * s,
          v = -x * s + y * c;
        const a = A(Math.atan2(v, u));
        const p = A(a - 2.094) < a ? a - 2.094 : a;
        return smooth(
          H(r * C(p) - 0.552, r * S(p)) - 0.205,
          segment(r * C(p), r * S(p), 0, 0, 0.55, 0) - 0.093,
          0.095,
        );
      }
      case "power":
        return m(
          ((y - 0.08) * 0.57735 < -X
            ? H(X - 0.28, y + 0.405)
            : A(H(x, y - 0.08) - 0.56)) - 0.115,
          box(x, y + 0.365, 0.112, 0.39, 0.11),
        );
      case "link": {
        const u = (x - y) * 0.7071,
          v = (x + y) * 0.7071;
        const h = 0.34 + 0.052 * beat;
        const loops = A(H(M(A(A(u) - h) - 0.174, 0), v) - 0.278) - 0.088;
        return m(M(loops, 0.13 - A(u)), box(u, v, 0.405, 0.093, 0.09));
      }
      case "wifi": {
        const wave = (radius: number, width: number) =>
          M(A(H(x, y - 0.527) - radius) - width, (X + y - 0.527) * 0.707);
        return m(
          H(x, y - 0.527) - 0.132,
          wave(0.468, 0.102),
          wave(0.79, 0.092 + 0.016 * beat),
          wave(1.106, 0.086 + 0.031 * beat),
        );
      }
      case "command": {
        const u = X - 0.347,
          v = Y - 0.347;
        return m(
          M(A(H(u - 0.18, v - 0.18) - 0.18) - 0.073, -M(u, v)),
          box(X - 0.347, y, 0.074, 0.524, 0.07),
          box(x, Y - 0.347, 0.524, 0.074, 0.07),
        );
      }
    }
  };
}
function paint(
  img: ImageData,
  variant: GlassLoaderVariant,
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
      if (z > 0.02) continue;
      let hue = clamp(0.49 + y * 0.42 + x * 0.24 + 0.16 * S(t * 3 + x * 5)),
        light = 0,
        dark = 1,
        alpha = 1;
      const h = 0.003,
        dx = d(x + h, y) - z,
        dy = d(x, y + h) - z,
        len = H(dx, dy) || 1;
      const depth = M(0, -z),
        edge = Math.exp(-depth * 12),
        normal = (dx * 0.52 + dy * 0.855) / len;
      const shine = P(M(0, -normal), 9) * Math.exp(-P((depth - 0.043) * 31, 2));
      const rim = P(M(0, normal), 4) * Math.exp(-P((depth - 0.024) * 64, 2));
      const band = Math.exp(-P((y + x * 0.34 + 0.36 + 0.11 * S(t * 2)) * 9, 2));
      hue = clamp(hue + 0.42 * normal * edge + 0.16 * S(x * 6 + y * 4 + t));
      dark =
        1 -
        0.27 * edge -
        0.18 * Math.exp(-P((depth - 0.095) * 16, 2)) * M(0, normal);
      light = clamp(
        0.08 +
          0.38 * (1 - edge) +
          0.16 * band +
          shine +
          rim +
          0.45 * Math.exp(-depth * 110) +
          0.22 * M(0, -y),
      );
      alpha = clamp(0.55 - (z * n) / 2) * (0.73 + 0.27 * edge);
      for (let ch = 0; ch < 3; ch++)
        pixels[k + ch] = mix(mix(base[ch], end[ch], hue) * dark, 255, light);
      pixels[k + 3] = alpha * 255;
    }
}
export function GlassLoader({
  variant = "cloud",
  size = 48,
  speed = 1,
  colors,
  label = "Loading",
  className,
  style,
}: GlassLoaderProps) {
  const ref = React.useRef<HTMLCanvasElement>(null);
  const [lo, hi] = colors ?? palettes[glassLoaderVariants.indexOf(variant)];
  const n =
    typeof size === "number"
      ? Math.min(192, Math.max(72, Math.round(size * 1.8)))
      : 144;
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
        filter: "drop-shadow(0 3px 4px #33477918)",
        ...style,
      }}
    />
  );
}
export default GlassLoader;

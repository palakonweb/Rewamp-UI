"use client";
import * as React from "react";

type Props = {
  defaultColor?: string;
  onChange?: (hex: string) => void;
  defaultOpen?: boolean;
};
type HSV = [number, number, number];
const clamp = (v: number, max = 1) => Math.max(0, Math.min(max, v));
function fromHex(hex: string): HSV {
  const [r, g, b] = hex
    .replace("#", "")
    .match(/../g)!
    .map((n) => parseInt(n, 16) / 255);
  const v = Math.max(r, g, b),
    d = v - Math.min(r, g, b);
  const hue =
    d === 0
      ? 0
      : v === r
        ? (g - b) / d
        : v === g
          ? 2 + (b - r) / d
          : 4 + (r - g) / d;
  return [(hue * 60 + 360) % 360, v ? d / v : 0, v];
}
function toHex([h, s, v]: HSV) {
  return (
    "#" +
    [5, 3, 1]
      .map((n) => {
        const k = (n + h / 60) % 6;
        return Math.round(255 * v * (1 - s * clamp(Math.min(k, 4 - k))))
          .toString(16)
          .padStart(2, "0");
      })
      .join("")
      .toUpperCase()
  );
}
const valid = /^#?[\da-f]{6}$/i;
const presets = [
  "#FF453A",
  "#FF9F0A",
  "#FFD60A",
  "#34C759",
  "#00C7BE",
  "#32ADE6",
  "#007AFF",
  "#5856D6",
  "#AF52DE",
  "#FF2D55",
];
const spectrum = Array.from(
  { length: 13 },
  (_, i) => "hsl(" + ((180 + i * 30) % 360) + " 88% 61%)",
).join(",");
// Exact critically damped spring. Keep velocity when the user reverses direction.
function advance(
  position: number,
  velocity: number,
  target: number,
  dt: number,
) {
  const rate = target ? 17 : 21;
  const offset = position - target;
  const impulse = velocity + rate * offset;
  const decay = Math.exp(-rate * dt);
  return {
    position: target + (offset + impulse * dt) * decay,
    velocity: (velocity - rate * impulse * dt) * decay,
  };
}

function usePaletteMotion(open: boolean) {
  const panel = React.useRef<HTMLDivElement>(null);
  const motion = React.useRef({ position: Number(open), velocity: 0 });
  React.useEffect(() => {
    const element = panel.current;
    if (!element) return;
    const target = Number(open);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      previous = performance.now();
    const tick = (time: number) => {
      const dt = Math.max(0, time - previous) / 1000;
      previous = time;
      const next = advance(
        motion.current.position,
        motion.current.velocity,
        target,
        dt,
      );
      const done =
        reduced.matches ||
        (Math.abs(next.position - target) < 0.001 &&
          Math.abs(next.velocity) < 0.02);
      motion.current = done ? { position: target, velocity: 0 } : next;
      const p = clamp(motion.current.position);
      element.style.visibility = p === 0 ? "hidden" : "visible";
      element.style.opacity = String(p * p * (3 - 2 * p));
      element.style.transform =
        p === 1
          ? "none"
          : "translate3d(0," +
            (1 - p) * 24 +
            "px,0) scale(" +
            (0.9 + 0.1 * p) +
            ")";
      if (!done) frame = requestAnimationFrame(tick);
    };
    tick(previous);
    return () => cancelAnimationFrame(frame);
  }, [open]);
  return panel;
}
export default function LiquidColorPicker({
  defaultColor = "#8054F6",
  defaultOpen = false,
  onChange,
}: Props) {
  const [[h, s, v], setHSV] = React.useState<HSV>(() =>
    fromHex(valid.test(defaultColor) ? defaultColor : "#8054F6"),
  );
  const [open, setOpen] = React.useState(defaultOpen);
  const panel = usePaletteMotion(open);
  const [draft, setDraft] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);
  const root = React.useRef<HTMLDivElement>(null),
    rail = React.useRef<HTMLDivElement>(null),
    field = React.useRef<HTMLInputElement>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const id = React.useId(),
    hex = toHex([h, s, v]);
  const progress = (h >= 180 ? h - 180 : h + 180) / 360;
  const [end, setEnd] = React.useState(false);
  const t = h === 180 && end ? 1 : progress;
  function change(next: HSV) {
    setHSV(next);
    setDraft(null);
    setCopied(false);
    onChange?.(toHex(next));
  }
  function hue(x: number) {
    x = clamp(x);
    setEnd(x === 1);
    change([(180 + 360 * x) % 360, s, v]);
  }
  /* hue() used to call setOpen(true), so dragging the hue re-opened a
     palette the toggle had just closed and the toggle looked like it
     did not control the panel. Changing the hue no longer opens
     anything; a tap on the rail that does not travel does (see
     onPointerUp in drag), which is the click most people try first. */
  function close() {
    setOpen(false);
    setDraft(null);
  }
  React.useEffect(() => {
    if (!open) return;
    function outside(e: PointerEvent) {
      if (!root.current?.contains(e.target as Node)) close();
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        close();
        rail.current?.focus({ preventScroll: true });
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const sample = React.useRef({ x: 0, time: 0, offset: 0, start: 0, moved: false });
  const relax = React.useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  React.useEffect(() => () => clearTimeout(relax.current), []);
  function release() {
    clearTimeout(relax.current);
    rail.current?.style.removeProperty("--stretch");
    rail.current?.removeAttribute("data-dragging");
  }
  function drag(track: boolean) {
    function update(e: React.PointerEvent<HTMLDivElement>) {
      const r = e.currentTarget.getBoundingClientRect();
      const x = clamp(
        (e.clientX - r.left - (track ? sample.current.offset : 0)) / r.width,
      );
      if (track) hue(x);
      else change([h, x, 1 - clamp((e.clientY - r.top) / r.height)]);
    }
    return {
      onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
        if (!e.isPrimary || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        if (track) {
          const el = e.currentTarget;
          const bounds = el.getBoundingClientRect();
          const delta = e.clientX - bounds.left - t * bounds.width;
          sample.current = {
            x: e.clientX,
            time: e.timeStamp,
            offset: Math.abs(delta) < bounds.width * 0.145 ? delta : 0,
            start: e.clientX,
            moved: false,
          };
          el.dataset.dragging = "true";
        }
        update(e);
      },
      onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
        if (track) {
          const prev = sample.current,
            el = e.currentTarget;
          const speed =
            Math.abs(e.clientX - prev.x) / Math.max(5, e.timeStamp - prev.time);
          el.style.setProperty("--stretch", String(clamp(speed / 1.35)));
          if (Math.abs(e.clientX - prev.start) > 3) prev.moved = true;
          prev.x = e.clientX;
          prev.time = e.timeStamp;
          clearTimeout(relax.current);
          relax.current = setTimeout(
            () => el.style.removeProperty("--stretch"),
            85,
          );
        }
        update(e);
      },
      /* A tap on the rail - pressed and let go without travelling -
         opens the palette. Dragging the hue never does: that is what
         made the toggle look like it did not own the panel. The lens
         is the biggest thing in the control, so clicking it and
         getting nothing was the whole component looking broken. */
      onPointerUp(e: React.PointerEvent<HTMLDivElement>) {
        if (track && !sample.current.moved && e.isPrimary) setOpen(true);
      },
      onLostPointerCapture() {
        if (track) release();
      },
    };
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(hex);
    } catch {
      field.current?.select();
      if (!document.execCommand("copy")) return;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1300);
  }
  function commit() {
    if (draft && valid.test(draft)) change(fromHex(draft));
    setDraft(null);
  }
  return (
    <div
      ref={root}
      className="lcp"
      style={
        {
          "--ink": hex,
          "--hue": "hsl(" + h + " 100% 50%)",
          "--rain": "linear-gradient(90deg," + spectrum + ")",
        } as React.CSSProperties
      }
    >
      <style>{css}</style>
      <div
        ref={panel}
        className="lcp-expand"
        data-open={open}
        id={id}
        aria-hidden={!open}
      >
        <div className="lcp-clip">
          <section aria-label="Color palette">
            <header>
              <strong>Colors</strong>
              <button
                type="button"
                className="lcp-done"
                tabIndex={open ? 0 : -1}
                onClick={() => {
                  close();
                  rail.current?.focus();
                }}
              >
                Done
              </button>
            </header>
            <div
              className="lcp-pad"
              {...drag(false)}
              role="group"
              aria-label="Saturation and brightness"
            >
              <span
                className="lcp-dot"
                style={{ left: s * 100 + "%", top: (1 - v) * 100 + "%" }}
              />
              {["Saturation", "Brightness"].map((name, i) => (
                <input
                  key={name}
                  type="range"
                  className="lcp-hidden"
                  tabIndex={open ? 0 : -1}
                  aria-label={name}
                  value={Math.round((i ? v : s) * 100)}
                  onChange={(e) => {
                    const val = +e.target.value / 100;
                    change(i ? [h, s, val] : [h, val, v]);
                  }}
                />
              ))}
            </div>
            <div className="lcp-presets">
              {presets.map((c) => (
                <button
                  type="button"
                  tabIndex={open ? 0 : -1}
                  key={c}
                  aria-label={c}
                  aria-pressed={c === hex}
                  style={{ background: c }}
                  onClick={() => change(fromHex(c))}
                />
              ))}
            </div>
          </section>
        </div>
      </div>
      <div className="lcp-strip">
        <div
          ref={rail}
          className="lcp-rail"
          role="slider"
          tabIndex={0}
          aria-label="Hue"
          aria-controls={id}
          aria-valuemin={0}
          aria-valuemax={360}
          aria-valuenow={Math.round(t * 360)}
          aria-valuetext={Math.round(h) + " degrees, " + hex}
          {...drag(true)}
          onKeyDown={(e) => {
            const step = (e.shiftKey ? 10 : 1) / 360;
            switch (e.key) {
              case "Enter":
              case " ":
                setOpen(!open);
                break;
              case "ArrowLeft":
              case "ArrowDown":
                hue(t - step);
                break;
              case "ArrowRight":
              case "ArrowUp":
                hue(t + step);
                break;
              case "Home":
                hue(0);
                break;
              case "End":
                hue(1);
                break;
              default:
                return;
            }
            e.preventDefault();
          }}
        >
          <div className="lcp-ball" style={{ left: t * 100 + "%" }}>
            <div
              className="lcp-lens"
              style={{ backgroundPosition: t * 100 + "% 50%" }}
            />
          </div>
        </div>
      </div>
      <div className="lcp-value">
        <button
          type="button"
          className="lcp-sample"
          aria-label="Toggle palette"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
        />
        <input
          aria-label="HEX color"
          ref={field}
          spellCheck={false}
          value={draft ?? hex}
          maxLength={7}
          onFocus={(e) => e.target.select()}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
            if (e.key === "Escape") {
              e.stopPropagation();
              setDraft(null);
              rail.current?.focus();
            }
          }}
        />
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? "Copied" : "Copy HEX"}
          title="Copy HEX"
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke={copied ? "#249e51" : "currentColor"}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {copied ? (
              <path d="M4 12l5 5L20 6" />
            ) : (
              <>
                <rect x="8" y="8" width="13" height="13" rx="3" />
                <path d="M15 5a2 2 0 0 0-2-2H6a3 3 0 0 0-3 3v7a2 2 0 0 0 2 2" />
              </>
            )}
          </svg>
        </button>
      </div>
    </div>
  );
}
const css = `
.lcp,.lcp *{box-sizing:border-box}
.lcp{width:min(100%,434px);font:15px -apple-system,BlinkMacSystemFont,"Helvetica Neue",sans-serif;color:#18191c;user-select:none;-webkit-tap-highlight-color:transparent;container-type:inline-size;position:relative;isolation:isolate}
.lcp button,.lcp input{border:none;background:none;padding:0;margin:0;font:inherit;color:inherit}
.lcp button{display:grid;place-items:center;cursor:pointer;transition:transform .18s}
.lcp button:active{transform:scale(.92)}
.lcp :focus-visible,.lcp-pad:focus-within{outline:3px solid #007aff66;outline-offset:4px}
.lcp-expand{position:absolute;bottom:100%;left:0;right:0;transform-origin:50% calc(100% - 24px)}
.lcp-expand[data-open=false]{visibility:hidden;opacity:0;pointer-events:none}
.lcp-clip{display:flow-root}
.lcp section{margin:12px 10px 32px;padding:0 16px 18px;border-radius:32px;background:#ffffffc9;backdrop-filter:blur(28px) saturate(160%);box-shadow:0 12px 24px -14px #25314a36,0 2px 6px #3442630a,inset 0 0 0 1px #fffe}
.lcp header,.lcp-presets{display:flex;align-items:center;justify-content:space-between}
.lcp header{height:57px;padding:0 5px;letter-spacing:-.5px;font-size:19px}
.lcp .lcp-done{font-size:15px;font-weight:600;color:#007aff;min-height:40px}
.lcp-pad,.lcp-rail{position:relative;touch-action:none;cursor:crosshair}
.lcp-pad{height:clamp(122px,min(58cqw,34svh),255px);border-radius:19px;background:linear-gradient(transparent,#000),linear-gradient(90deg,#fff,transparent),var(--hue);box-shadow:inset 0 0 0 1px #0000000b}
.lcp-dot{position:absolute;width:26px;height:26px;transform:translate(-50%,-50%);border-radius:50%;border:3px solid white;background:var(--ink);box-shadow:0 1px 5px #0005,inset 0 0 1px #0005;transition:scale .15s;pointer-events:none}
.lcp-pad:active .lcp-dot{width:32px;height:32px}
.lcp-hidden{position:absolute;width:1px;height:1px;clip-path:inset(50%);pointer-events:none}
.lcp-presets{margin:20px 2px 0}
.lcp-presets button{width:7cqw;max-width:29px;aspect-ratio:1;border-radius:50%;box-shadow:inset 0 0 0 1px #00000008}
.lcp-presets button:hover{transform:scale(1.13)}
.lcp-presets button[aria-pressed=true]{outline:2px solid #3338;outline-offset:2px}
.lcp-strip{padding:0 14%;height:20cqw;display:grid;align-items:center}
.lcp-rail{height:11cqw;cursor:grab;border-radius:0;background:var(--rain)}
.lcp-rail:active{cursor:grabbing}
.lcp-rail:before,.lcp-rail:after{content:"";position:absolute;width:5.6cqw;top:0;bottom:0;background:hsl(180 88% 61%)}
.lcp-rail:before{right:99.95%;border-radius:5.2cqw 0 0 5.2cqw}
.lcp-rail:after{left:99.95%;border-radius:0 5.2cqw 5.2cqw 0}
.lcp-ball{position:absolute;top:50%;width:21cqw;height:16cqw;transform:translate(-50%,-50%);pointer-events:auto;z-index:1;transition:left .22s cubic-bezier(.2,.8,.3,1)}
.lcp-rail[data-dragging] .lcp-ball{transition:none}
.lcp-lens{position:absolute;inset:0;border-radius:7cqw;background-image:var(--rain);background-size:680% 100%;box-shadow:0 14px 15px -9px #28314840,inset 1px 1px 2px #fff9,inset -1px -1px 2px #fff7,inset 0 -4px 9px #0001;transition:transform .42s cubic-bezier(.18,1.6,.35,1)}
.lcp-rail[data-dragging] .lcp-lens{transform:scale(calc(1.09 + var(--stretch,0)*.23),calc(1.035 - var(--stretch,0)*.10));transition:transform .14s cubic-bezier(.22,.68,.25,1)}
@media(prefers-reduced-motion:reduce){.lcp-rail[data-dragging] .lcp-lens{transform:none}}
.lcp-lens:before,.lcp-lens:after{position:absolute;content:"";inset:0;border-radius:inherit}
.lcp-lens:before{background:radial-gradient(ellipse 39% 8% at 50% 9%,#fff 0%,#ffffffa8 58%,transparent 100%),radial-gradient(ellipse 40% 9% at 50% 91%,#f7f8fbe8 0%,#ffffff99 55%,transparent 100%),linear-gradient(110deg,#fff4,transparent 35% 68%,#fff3)}
.lcp-lens:after{box-shadow:inset 0 0 0 1px #fff6,inset 0 0 10px #fff3}
.lcp-value{display:flex;align-items:center;justify-content:center;gap:8px;margin:30px auto 6px;width:max-content;border-radius:99px;background:#fffc;padding:7px 11px 7px 9px;box-shadow:0 3px 12px #2028420b,inset 0 0 0 1px white}
.lcp-value .lcp-sample{background:var(--ink);width:26px;height:26px;border-radius:50%;box-shadow:inset 0 0 0 1px #0001}
.lcp-value input{width:75px;font:500 14px ui-monospace,monospace;color:#41434a;text-align:center;user-select:text}
.lcp-value button{color:#797c85;width:26px;height:28px}
:is(.dark,[data-theme=dark]) .lcp{color:#f4f4f5}
:is(.dark,[data-theme=dark]) .lcp section{background:#232325e0;box-shadow:0 16px 32px -14px #000c,inset 0 0 0 1px #ffffff14}
:is(.dark,[data-theme=dark]) .lcp .lcp-done{color:#4da3ff}
:is(.dark,[data-theme=dark]) .lcp-presets button[aria-pressed=true]{outline-color:#fffa}
:is(.dark,[data-theme=dark]) .lcp-value{background:#2a2a2c;box-shadow:0 3px 12px #0006,inset 0 0 0 1px #ffffff17}
:is(.dark,[data-theme=dark]) .lcp-value input{color:#ececee}
:is(.dark,[data-theme=dark]) .lcp-value button{color:#a6a6ad}
@media(prefers-reduced-motion:reduce){.lcp *{transition:none!important}}
`;

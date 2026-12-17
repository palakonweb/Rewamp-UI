"use client";
import * as React from "react";

// Label, highlight, body, ink, eyes, mouth. Matching SVG commands allow expression changes.
const states = {
  draft: [
    "Draft",
    "#d6dde9",
    "#748095",
    "#354255",
    "M8 12Q9 13 10 12M14 12Q15 13 16 12",
    "M10 16Q12 17 14 16",
  ],
  todo: [
    "To do",
    "#d8baff",
    "#8456e8",
    "#4b288d",
    "M9 10Q9 11 9 12M15 10Q15 11 15 12",
    "M10 15Q12 16 14 15",
  ],
  progress: [
    "In progress",
    "#ffdc89",
    "#ef861c",
    "#844105",
    "M9 10Q9 11 9 12M15 10Q15 11 15 12",
    "M10 15Q12 18 14 15",
  ],
  review: [
    "In review",
    "#94d9ff",
    "#397df1",
    "#17448d",
    "M9 9Q9 10 9 11M15 9Q15 10 15 11",
    "M10 16Q12 16 14 15",
  ],
  completed: [
    "Completed",
    "#9cf2bf",
    "#12a472",
    "#075a3c",
    "M7.5 11Q9 8 10.5 11M13.5 11Q15 8 16.5 11",
    "M9 14Q12 19 15 14",
  ],
  shipped: [
    "Shipped",
    "#ffaddc",
    "#e44d9d",
    "#8c1c55",
    "M7 10Q9 10 10 11M14 11Q15 10 17 10",
    "M9 14Q12 20 15 14",
  ],
  canceled: [
    "Canceled",
    "#c6c7d2",
    "#777687",
    "#424254",
    "M8 10L10 12M14 10L16 12M10 10L8 12M16 10L14 12",
    "M10 15Q12 15 14 15",
  ],
  paused: [
    "Paused",
    "#fff294",
    "#daa612",
    "#785206",
    "M8 11Q9 12 10 11M14 11Q15 12 16 11",
    "M10 15Q12 16 14 15",
  ],
  blocked: [
    "Blocked",
    "#ffa497",
    "#e44048",
    "#951f29",
    "M9 10Q9 11 9 12M15 10Q15 11 15 12",
    "M9.5 16Q12 13 14.5 16",
  ],
} as const;
export type Status = keyof typeof states;
export const statuses = Object.keys(states) as Status[];
export interface GlassStatusProps {
  status: Status;
  /** Overall badge height in pixels. */
  size?: number;
  label?: string;
  className?: string;
  style?: React.CSSProperties;
}
const useLayout =
  typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;
export function GlassStatus({
  status,
  size = 32,
  label,
  className = "",
  style,
}: GlassStatusProps) {
  const [name, shine, body, ink, eyes, mouth] = states[status];
  const text = label ?? name;
  const measure = React.useRef<HTMLSpanElement>(null);
  const [width, setWidth] = React.useState<number>();
  useLayout(() => {
    const node = measure.current!;
    const update = () => setWidth(node.offsetWidth + 1);
    update();
    if (typeof ResizeObserver === "undefined") return;
    const obs = new ResizeObserver(update);
    obs.observe(node);
    return () => obs.disconnect();
  }, [text, size]);
  return (
    <span
      role="status"
      aria-atomic="true"
      className={"gs-badge " + className}
      data-state={status}
      style={
        {
          "--gs-light": shine,
          "--gs-color": body,
          "--gs-ink": ink,
          fontSize: size / 2,
          ...style,
        } as React.CSSProperties
      }
      onPointerMove={(e) => {
        const el = e.currentTarget,
          r = el.getBoundingClientRect();
        el.style.setProperty(
          "--gs-x",
          (100 * (e.clientX - r.left)) / r.width + "%",
        );
      }}
      onPointerLeave={(e) => e.currentTarget.style.removeProperty("--gs-x")}
    >
      <style>{css}</style>
      <span className="gs-orb" aria-hidden>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <g className="gs-face">
            <path className="gs-eyes" d={eyes} />
            <path d={mouth} />
          </g>
        </svg>
        {status === "progress" && <i />}
      </span>
      <span className="gs-clip" style={{ width }}>
        <span ref={measure} key={text} className="gs-name">
          {text}
        </span>
      </span>
    </span>
  );
}
export default GlassStatus;
const css = `
.gs-badge{isolation:isolate;position:relative;box-sizing:border-box;display:inline-flex;align-items:center;vertical-align:middle;height:2em;gap:.45em;padding:0 .86em 0 .29em;border-radius:2em;white-space:nowrap;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;font-weight:550;letter-spacing:-.025em;line-height:1.2;color:var(--gs-ink);background-color:color-mix(in srgb,var(--gs-light) 30%,#ffffff94);backdrop-filter:blur(14px) saturate(155%);-webkit-backdrop-filter:blur(14px) saturate(155%);box-shadow:inset 0 1px 1px #fffffff5,inset 0 -1px 1px #ffffffc9,inset 0 -.12em .3em color-mix(in srgb,var(--gs-color) 17%,transparent),0 0 0 1px color-mix(in srgb,var(--gs-color) 24%,transparent),0 .18em .45em -.18em color-mix(in srgb,var(--gs-color) 24%,transparent);transition:color .42s,background-color .48s,box-shadow .45s}
.gs-badge::before,.gs-badge::after,.gs-orb::before{content:"";position:absolute;inset:0;pointer-events:none;border-radius:inherit}
.gs-badge::before{z-index:-1;background:linear-gradient(168deg,#ffffff80,transparent 43%,#ffffff30 80%),radial-gradient(ellipse 44% 82% at var(--gs-x,27%) 0%,#ffffffbf,transparent)}
.gs-badge::after{z-index:-1;background:linear-gradient(110deg,transparent 27%,#fff8,transparent 68%) no-repeat;background-size:26% 100%;background-position:-50% 0;transition:background-position .72s}
.gs-badge:hover::after{background-position:150% 0}
.gs-orb{display:block;position:relative;height:1.42em;width:1.42em;flex:none;border-radius:50%;background-color:var(--gs-color);background-image:radial-gradient(ellipse at 52% 117%,#fff9,transparent 43%),radial-gradient(circle at 33% 15%,#fff6,transparent 56%),linear-gradient(155deg,transparent 31%,#13084223 78%,transparent);box-shadow:inset .04em .08em .08em #fff9,inset -.05em -.08em .13em #15192c23,0 .08em .13em #20284129,0 0 0 .05em #fff9;transition:background-color .42s}
.gs-orb:before{inset:7% 20% 57% 16%;background:linear-gradient(#fffd,#fff0);transform:rotate(-12deg);opacity:.84}
.gs-orb svg{display:block;width:100%;height:100%;filter:drop-shadow(0 .035em .025em #0002)}
.gs-orb path{transition:d .35s ease}
.gs-orb i{position:absolute;inset:-.094em;border:.08em solid transparent;border-top-color:var(--gs-color);border-right-color:var(--gs-color);border-radius:50%;animation:gs-orbit 1.45s linear infinite}
.gs-face,.gs-eyes{transform-origin:center;transform-box:fill-box}
.gs-eyes{animation:gs-blink 4.3s infinite}
.gs-badge[data-state=review] .gs-face{animation:gs-scan 2.8s ease-in-out infinite}
.gs-badge[data-state=shipped] .gs-face{transform:rotate(-9deg)}
.gs-badge[data-state=paused] .gs-eyes,.gs-badge[data-state=canceled] .gs-eyes{animation:none}
.gs-clip{display:inline-block;overflow:hidden;transition:width .42s cubic-bezier(.22,.78,.24,1);padding-block:.14em}
.gs-name{display:inline-block;animation:gs-enter .35s ease-out both}
@keyframes gs-enter{from{opacity:0;transform:translateY(.34em);filter:blur(.1em)}}
@keyframes gs-orbit{to{transform:rotate(360deg)}}
@keyframes gs-blink{0%,45%,49%,100%{transform:scaleY(1)}47%{transform:scaleY(.08)}}
@keyframes gs-scan{0%,100%{transform:translateX(-1.6px)}50%{transform:translateX(1.6px)}}
@media(prefers-reduced-motion:reduce){.gs-badge,.gs-badge *,.gs-badge:after{animation:none!important;transition:none!important}}
`;

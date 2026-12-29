"use client";
import * as React from "react";

export type Metric = "heart" | "steps" | "sleep" | "water" | "breathing";
export type HealthHistory = Record<Metric, readonly number[]>;
const meta = [
  [
    "heart",
    "Heart rate",
    "bpm",
    "#f25367",
    "M12 21C9 18 2 14 2 8.5a5.4 5.4 0 0 1 10-3 5.4 5.4 0 0 1 10 3C22 14 15 18 12 21Z",
  ],
  [
    "steps",
    "Steps",
    "steps",
    "#14ac86",
    "M13 5a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM5 13l2-4 5-2 3 5 4 1M12 8l-2 6 5 3 1 5M10 14l-2 5-5 2",
  ],
  [
    "sleep",
    "Sleep",
    "h",
    "#8161e9",
    "M20.5 14.3A9.3 9.3 0 0 1 9.7 3.5a9 9 0 1 0 10.8 10.8ZM17 3v5m-2.5-2.5h5",
  ],
  [
    "water",
    "Hydration",
    "L",
    "#3296ee",
    "M12 2C9 7 4.6 11.3 4.6 15a7.4 7.4 0 0 0 14.8 0C19.4 11.3 15 7 12 2ZM8 15q0 3 3 3",
  ],
  [
    "breathing",
    "Respiration",
    "br/min",
    "#de8b2a",
    "M3 8h10a3 3 0 1 0-3-3M2 12h17a2.5 2.5 0 1 0-2.5-2.5M5 16h9a3 3 0 1 1-3 3",
  ],
] as const;
// One cat. Daily readings in chronological order, ending on endDate. Sleep uses decimal hours.
export const sampleHealth: HealthHistory = {
  heart: [
    156, 158, 157, 162, 161, 164, 160, 159, 156, 157,
    162, 166, 164, 168, 170, 163, 161, 162, 158, 154,
    157, 159, 158, 163, 162, 169, 165, 164, 161, 160,
  ],
  steps: [
    5320, 7610, 8450, 4090, 6750, 6210, 9780, 8540, 6290, 4800, 7700, 9350,
    10230, 7160, 8930, 6110, 5780, 7250, 8650, 9450, 5350, 8710, 6500, 8755,
    6440, 7740, 10430, 9810, 7540, 8426,
  ],
  sleep: [
    13.8, 13.5, 12.2, 13, 14, 13.4, 14.2, 12.7, 13, 13.4,
    13.1, 12.6, 14.2, 13.6, 12.4, 12.7, 13.3, 13.9, 14.1, 11.9,
    13.7, 13.4, 12.8, 13.8, 12.5, 13.5, 14.3, 13.4, 13, 13.6,
  ],
  water: [
    0.18, 0.16, 0.22, 0.25, 0.2, 0.16, 0.18, 0.22, 0.24, 0.15,
    0.2, 0.23, 0.26, 0.18, 0.2, 0.22, 0.15, 0.19, 0.23, 0.26,
    0.22, 0.18, 0.17, 0.2, 0.21, 0.19, 0.25, 0.21, 0.2, 0.24,
  ],
  breathing: [
    24, 23, 23, 25, 26, 25, 24, 24, 23, 25,
    26, 25, 24, 22, 23, 23, 24, 26, 25, 23,
    24, 24, 23, 22, 23, 24, 25, 25, 23, 24,
  ],
};
const fmt = (v: number) =>
  v.toLocaleString("en-US", { maximumFractionDigits: v < 1 ? 2 : 1 });
function plot(values: readonly number[], bars: boolean) {
  const low = bars ? 0 : Math.min(...values),
    high = Math.max(...values);
  const pts = values.map((v, i) => ({
    x: 12 + (i * 416) / Math.max(1, values.length - 1),
    y: high === low ? 61 : 100 - (80 * (v - low)) / (high - low),
  }));
  let path = "M" + pts[0].x + " " + pts[0].y;
  pts.slice(1).forEach(({ x, y }, i) => {
    const mid = (x + pts[i].x) / 2;
    path +=
      " C" + mid + " " + pts[i].y + " " + mid + " " + y + " " + x + " " + y;
  });
  return { pts, path };
}
function Chart({
  data,
  bars,
  days,
  end,
}: {
  data: readonly number[];
  bars: boolean;
  days: number;
  end: Date;
}) {
  const [index, select] = React.useState<number | null>(null);
  const uid = React.useId().replace(/:/g, "");
  const { pts, path } = plot(data, bars),
    last = data.length - 1,
    at = index === null ? last : Math.min(last, index),
    p = pts[at];
  const date = (i: number) => {
    const d = new Date(end);
    d.setDate(d.getDate() - last + i);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };
  const ticks = Array.from({ length: Math.min(5, data.length) }, (_, i) =>
    Math.round((last * i) / Math.max(1, Math.min(4, last))),
  );
  const average = data.reduce((s, n) => s + n, 0) / data.length;
  function scrub(e: React.PointerEvent<SVGSVGElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    select(
      Math.min(
        last,
        Math.max(
          0,
          Math.round(
            ((((e.clientX - r.left) / r.width) * 440 - 12) * last) / 416,
          ),
        ),
      ),
    );
  }
  return (
    <>
      <div className="hv-value">
        <div>
          <strong>{fmt(data[at])}</strong>
          <span className="hv-unit" />
        </div>
        <span>{index === null ? "Latest" : date(at)}</span>
      </div>
      <svg
        viewBox="0 0 440 126"
        className="hv-chart"
        tabIndex={0}
        role="slider"
        aria-label="Daily readings"
        aria-valuemin={1}
        aria-valuemax={data.length}
        aria-valuenow={at + 1}
        aria-valuetext={date(at) + ", " + fmt(data[at])}
        onPointerMove={scrub}
        onPointerDown={scrub}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") select(null);
        }}
        onBlur={() => select(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            e.stopPropagation();
            select(
              Math.max(
                0,
                Math.min(last, at + (e.key === "ArrowLeft" ? -1 : 1)),
              ),
            );
          }
          if (e.key === "Escape") select(null);
        }}
      >
        <defs>
          <linearGradient id={uid} x1="0" x2="0" y1="0" y2="1">
            <stop stopColor="currentColor" stopOpacity=".24" />
            <stop offset="1" stopColor="currentColor" stopOpacity=".005" />
          </linearGradient>
        </defs>
        {[20, 60, 100].map((y) => (
          <path
            key={y}
            d={"M12 " + y + "H428"}
            stroke="#e6e8ed"
            strokeDasharray="3 5"
          />
        ))}
        {bars ? (
          pts.map(({ x, y }, i) => {
            const w = days === 7 ? 22 : 9;
            return (
              <rect
                key={i}
                x={x - w / 2}
                y={y}
                width={w}
                height={119 - y}
                rx={w / 2}
                fill="currentColor"
                opacity={at === i ? 1 : 0.27 + (0.36 * (100 - y)) / 80}
                style={{ animationDelay: i * 12 + "ms" }}
              />
            );
          })
        ) : (
          <>
            <path
              d={path + " L" + pts[last].x + " 122 H12Z"}
              fill={"url(#" + uid + ")"}
              className="hv-area"
            />
            <path
              d={path}
              pathLength="1"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.2"
              strokeLinecap="round"
              className="hv-line"
            />
          </>
        )}
        <g className="hv-indicator">
          <path
            d={"M" + p.x + " 8V120"}
            stroke="currentColor"
            strokeOpacity=".42"
            strokeDasharray="3 3"
          />
          <circle cx={p.x} cy={p.y} r="11" fill="currentColor" opacity=".16" />
          <circle
            cx={p.x}
            cy={p.y}
            r="6"
            stroke="white"
            strokeWidth="2.5"
            fill="currentColor"
          />
        </g>
      </svg>
      <div className="hv-axis">
        {ticks.map((i) => (
          <span key={i}>{date(i)}</span>
        ))}
      </div>
      <footer>
        {[
          ["Average", average],
          ["Lowest", Math.min(...data)],
          ["Highest", Math.max(...data)],
        ].map(([key, v]) => (
          <div key={key}>
            {key}
            <b>{fmt(Number(v))}</b>
          </div>
        ))}
      </footer>
    </>
  );
}
export interface HealthStackProps {
  /** Supply up to 30 daily values per metric. The default data is illustrative. */
  history?: HealthHistory;
  endDate?: Date;
  initialMetric?: Metric;
  autoPlay?: boolean;
  interval?: number;
  onChange?: (metric: Metric) => void;
}
export default function HealthStackV2({
  history = sampleHealth,
  endDate = new Date(),
  initialMetric = "heart",
  autoPlay = false,
  interval = 5200,
  onChange,
}: HealthStackProps) {
  const [active, set] = React.useState(() =>
    Math.max(
      0,
      meta.findIndex((m) => m[0] === initialMetric),
    ),
  );
  const [days, period] = React.useState(30),
    [paused, pause] = React.useState(false),
    [busy, hold] = React.useState(false);
  const start = React.useRef<number | null>(null),
    swiped = React.useRef(false);
  const root = React.useRef<HTMLElement>(null);
  function go(step: number) {
    pause(true);
    const next = (active + step + 5) % 5;
    set(next);
    onChange?.(meta[next][0]);
    root.current?.focus({ preventScroll: true });
  }
  React.useEffect(() => {
    if (
      !autoPlay ||
      paused ||
      busy ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const id = setTimeout(
      () => {
        const next = (active + 1) % 5;
        set(next);
        onChange?.(meta[next][0]);
      },
      Math.max(2300, interval),
    );
    return () => clearTimeout(id);
  }, [autoPlay, paused, busy, active, interval, onChange]);
  return (
    <section
      ref={root}
      className="hv-stack"
      aria-label="Health trends"
      tabIndex={0}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") hold(true);
      }}
      onPointerLeave={() => {
        hold(false);
        start.current = null;
      }}
      onPointerDown={(e) => {
        swiped.current = false;
        start.current = e.clientY;
      }}
      onPointerCancel={() => {
        start.current = null;
      }}
      onPointerUp={(e) => {
        if (
          start.current !== null &&
          Math.abs(start.current - e.clientY) > 36
        ) {
          swiped.current = true;
          go(Math.sign(start.current - e.clientY));
        }
        start.current = null;
      }}
      onClickCapture={(e) => {
        if (swiped.current && e.detail) e.stopPropagation();
      }}
      onKeyDown={(e) => {
        if (
          ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)
        ) {
          e.preventDefault();
          go(["ArrowUp", "ArrowLeft"].includes(e.key) ? -1 : 1);
        }
        if (autoPlay && e.key === " " && e.target === e.currentTarget) {
          e.preventDefault();
          pause((v) => !v);
        }
      }}
    >
      <style>{css}</style>
      {meta.map(([key, title, unit, color, icon], i) => {
        const pos = ((i - active + 7) % 5) - 2,
          open = pos === 0,
          values = history[key].slice(-days);
        const compact = values.slice(-12);
        return (
          <article
            key={key}
            data-pos={pos}
            aria-hidden={Math.abs(pos) > 1}
            style={
              {
                "--hue": color,
                "--unit": '"' + unit + '"',
              } as React.CSSProperties
            }
          >
            <div className="hv-head">
              <span className="hv-icon">
                <svg
                  viewBox="0 0 24 24"
                  fill={i === 0 ? "currentColor" : "none"}
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d={icon} />
                </svg>
              </span>
              <b>{title}</b>
              {open ? (
                <div className="hv-period">
                  {[7, 30].map((n) => (
                    <button
                      key={n}
                      aria-pressed={n === days}
                      onClick={() => {
                        pause(true);
                        period(n);
                      }}
                    >
                      {n}D
                    </button>
                  ))}
                </div>
              ) : (
                <>
                  {compact.length > 0 && (
                    <>
                      <svg
                        className="hv-mini"
                        viewBox="0 0 440 126"
                        aria-hidden
                      >
                        <path
                          d={plot(compact, false).path}
                          stroke="currentColor"
                          strokeWidth="13"
                          fill="none"
                          strokeLinecap="round"
                        />
                      </svg>
                      <span className="hv-read">
                        {fmt(compact[compact.length - 1])} <small>{unit}</small>
                      </span>
                    </>
                  )}
                  <button
                    className="hv-switch"
                    tabIndex={Math.abs(pos) > 1 ? -1 : 0}
                    aria-label={"Show " + title}
                    onClick={() => go(pos)}
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16">
                      <path
                        d={pos < 0 ? "M3 10L8 5L13 10" : "M3 6L8 11L13 6"}
                        stroke="currentColor"
                        strokeWidth="1.6"
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </>
              )}
            </div>
            {open && (
              <div className="hv-detail" key={days}>
                {values.length ? (
                  <Chart
                    data={values}
                    bars={i === 1 || i === 2 || i === 3}
                    days={days}
                    end={endDate}
                  />
                ) : (
                  <p>No readings yet</p>
                )}
              </div>
            )}
          </article>
        );
      })}
    </section>
  );
}
const css = `
.hv-stack{position:relative;width:min(92%,504px,80svh);aspect-ratio:100/114;container-type:inline-size;touch-action:pan-x;user-select:none;color:#1c2029;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.hv-stack *{box-sizing:border-box}
.hv-stack button{font:inherit;color:inherit;background:none;border:none;cursor:pointer;padding:0}
.hv-stack:focus-visible,.hv-stack :focus-visible{outline:2px solid #92baff;outline-offset:3px;border-radius:3cqw}
.hv-stack article{position:absolute;top:0;left:5.5%;width:89%;height:13cqw;background:white;overflow:hidden;border-radius:5cqw;box-shadow:0 0 0 1px #1c284009,0 2px 3px #1c284005,0 7px 18px -8px #1c284015;transition:top .55s cubic-bezier(.55,0,.2,1),height .55s cubic-bezier(.55,0,.2,1),left .55s ease,width .55s ease,opacity .38s,box-shadow .4s,transform .38s,border-radius .45s}
.hv-stack article[data-pos="0"]{top:16cqw;left:0;width:100%;height:82cqw;border-radius:6.8cqw;box-shadow:0 0 0 1px #19295208,0 2px 4px #19295205,0 18px 45px -16px #19295220;z-index:2}
.hv-stack [data-pos="1"]{top:101cqw}
.hv-stack [data-pos="-2"],.hv-stack [data-pos="2"]{pointer-events:none;opacity:0;top:-6cqw;transform:scale(.84)}
.hv-stack [data-pos="2"]{top:107cqw}
.hv-head{height:13cqw;display:flex;align-items:center;gap:2.2cqw;padding:0 4cqw 0 2.8cqw;font-size:3.22cqw;transition:height .5s,padding .5s,font-size .5s}
.hv-head b{font-weight:600;letter-spacing:-.035em}
.hv-icon{color:var(--hue);display:grid;place-items:center;width:7.6cqw;height:7.6cqw;border-radius:2.55cqw;background:color-mix(in srgb,var(--hue) 11%,white)}
.hv-icon svg{width:54%;height:54%}
.hv-stack [data-pos="0"] .hv-head{height:17cqw;padding:1.8cqw 5.4cqw 0;font-size:3.9cqw}
.hv-mini{margin-left:auto;width:12.6cqw;color:var(--hue);overflow:visible}
.hv-read{margin-right:5cqw;font-weight:550;font-size:3.1cqw}
.hv-read small,.hv-unit{color:#838895;font-weight:400}
.hv-stack .hv-switch{position:absolute;inset:0;display:flex;justify-content:flex-end;align-items:center;padding-right:3.5cqw;color:#939aa5}
.hv-switch svg{width:3.2cqw}
.hv-period{margin-left:auto;display:flex;background:#f3f4f6;padding:.7cqw;border-radius:2.45cqw;gap:.25cqw}
.hv-period button{width:9.8cqw;height:5.9cqw;border-radius:1.9cqw;color:#737986;font-size:2.72cqw;font-weight:550;transition:background .2s,color .2s}
.hv-period button[aria-pressed=true]{background:white;color:#20232b;box-shadow:0 1px 4px #2233441c}
.hv-detail{padding:0 5.4cqw;animation:hvReveal .32s .17s both}
.hv-value{display:flex;align-items:center;justify-content:space-between;height:14cqw}
.hv-value strong{font-size:10cqw;line-height:1;letter-spacing:-.064em;font-weight:550}
.hv-unit:after{content:var(--unit);margin-left:1.6cqw;font-size:3.7cqw}
.hv-value>span{font-size:2.85cqw;color:#717987;display:flex;align-items:center;gap:1.45cqw}
.hv-value>span:before{content:"";width:1.4cqw;height:1.4cqw;border-radius:50%;background:var(--hue);box-shadow:0 0 0 .76cqw color-mix(in srgb,var(--hue) 13%,white)}
.hv-chart{width:100%;display:block;cursor:crosshair;color:var(--hue);overflow:visible}
.hv-axis{display:flex;justify-content:space-between;color:#79808d;font-size:2.55cqw;line-height:4.6cqw;letter-spacing:0}
.hv-detail footer{border-top:1px solid #eff0f3;margin-top:2.8cqw;display:flex;padding-top:3cqw;line-height:1.3}
.hv-detail footer div{flex:1;font-size:2.75cqw;color:#767e8c;letter-spacing:-.01em}
.hv-detail footer div+div{border-left:1px solid #eff0f3;padding-left:5cqw}
.hv-detail footer b{display:block;font-size:3.8cqw;color:#272d38;font-weight:550;margin-top:.55cqw;letter-spacing:-.035em}
.hv-chart rect{transform-origin:center bottom;transform-box:fill-box;animation:hvBars .48s cubic-bezier(.2,.72,.3,1) both;transition:opacity .14s}
.hv-line{stroke-dasharray:1;animation:hvDraw .68s .18s both}
.hv-area,.hv-indicator{animation:hvFade .45s .32s both}
.hv-chart:hover .hv-indicator{animation:none}
@keyframes hvFade{from{opacity:0}}
@keyframes hvReveal{from{opacity:0;transform:translateY(6px)}}
@keyframes hvDraw{from{stroke-dashoffset:1}}
@keyframes hvBars{from{transform:scaleY(.02)}}
@media(hover:hover){.hv-stack article:is([data-pos="1"],[data-pos="-1"]):hover{transform:scale(1.025);box-shadow:0 7px 23px -7px #22335524}}

/* ── Dark ────────────────────────────────────────────────────────
   The cards are white with near-black ink, so on a dark page the
   stack was a stack of lights. The accents stay - they are how a
   metric is told apart at a glance - and everything they are mixed
   into switches from white to the card's own dark. The page wins
   over the OS: the shell sets data-theme, and its light mode must
   survive a dark system. */
:is(.dark,[data-theme=dark]) .hv-stack{color:#e8eaee}
:is(.dark,[data-theme=dark]) .hv-stack article{background:#1b1c20;box-shadow:0 0 0 1px #ffffff14,0 2px 3px #00000040,0 7px 18px -8px #00000073}
:is(.dark,[data-theme=dark]) .hv-icon{background:color-mix(in srgb,var(--hue) 22%,#1b1c20)}
:is(.dark,[data-theme=dark]) .hv-read small,:is(.dark,[data-theme=dark]) .hv-unit{color:#9a9fa9}
:is(.dark,[data-theme=dark]) .hv-stack .hv-switch{color:#8d939d}
:is(.dark,[data-theme=dark]) .hv-period{background:#2a2c31}
:is(.dark,[data-theme=dark]) .hv-period button{color:#9a9fa9}
:is(.dark,[data-theme=dark]) .hv-period button[aria-pressed=true]{background:#3a3d44;color:#f3f4f6;box-shadow:0 1px 4px #00000059}
:is(.dark,[data-theme=dark]) .hv-value>span{color:#9a9fa9}
:is(.dark,[data-theme=dark]) .hv-value>span:before{box-shadow:0 0 0 .76cqw color-mix(in srgb,var(--hue) 26%,#1b1c20)}
:is(.dark,[data-theme=dark]) .hv-axis{color:#8d939d}
:is(.dark,[data-theme=dark]) .hv-detail footer div{color:#9a9fa9}
:is(.dark,[data-theme=dark]) .hv-detail footer b{color:#f1f2f4}

@media(prefers-color-scheme:dark){
:root:not([data-theme]) .hv-stack{color:#e8eaee}
:root:not([data-theme]) .hv-stack article{background:#1b1c20;box-shadow:0 0 0 1px #ffffff14,0 2px 3px #00000040,0 7px 18px -8px #00000073}
:root:not([data-theme]) .hv-icon{background:color-mix(in srgb,var(--hue) 22%,#1b1c20)}
:root:not([data-theme]) .hv-read small,:root:not([data-theme]) .hv-unit{color:#9a9fa9}
:root:not([data-theme]) .hv-stack .hv-switch{color:#8d939d}
:root:not([data-theme]) .hv-period{background:#2a2c31}
:root:not([data-theme]) .hv-period button{color:#9a9fa9}
:root:not([data-theme]) .hv-period button[aria-pressed=true]{background:#3a3d44;color:#f3f4f6;box-shadow:0 1px 4px #00000059}
:root:not([data-theme]) .hv-value>span{color:#9a9fa9}
:root:not([data-theme]) .hv-value>span:before{box-shadow:0 0 0 .76cqw color-mix(in srgb,var(--hue) 26%,#1b1c20)}
:root:not([data-theme]) .hv-axis{color:#8d939d}
:root:not([data-theme]) .hv-detail footer div{color:#9a9fa9}
:root:not([data-theme]) .hv-detail footer b{color:#f1f2f4}
}

@media(prefers-reduced-motion:reduce){.hv-stack *{transition:none!important;animation:none!important}}
`;

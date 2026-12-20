"use client";
import * as React from "react";

/** Nonnegative measurements. For paired charts, compare is the second series.
 * DotPlan accepts future dates with null values and a numeric plan. */
export type Point = { label: string; value: number | null; compare?: number };
export type GraphKind = "plan" | "area";
export type GraphProps = {
  data?: readonly Point[];
  title?: string;
  theme?: "light" | "dark";
  className?: string;
  format?: (value: number) => string;
  series?: readonly [string, string];
  onInspect?: (point: Point | null) => void;
};
const { min, max, round, abs } = Math;
const number = (n: number) =>
  n.toLocaleString("en-US", { maximumFractionDigits: 1 });
const money = (n: number) => "€" + number(n);
const dates = (v: number[], c?: number[]) =>
  v.map((value, i) => ({ label: i + 1 + " Oct", value, compare: c?.[i] }));
const actual = [
  42, 80, 119, 176, 214, 250, 283, 348, 492, 705, 822, 933, 997, 1061, 1105,
  1201, 1266, 1345, 1403, 1501, 1570,
];

export const sampleData: Record<GraphKind, Point[]> = {
  plan: Array.from({ length: 31 }, (_, i) => ({
    label: i + 1 + " Oct",
    value: actual[i] ?? null,
    compare: round(((i + 1) * 2000) / 31),
  })),
  area: dates(
    [
      21, 24, 22, 35, 38, 34, 38, 50, 52, 45, 47, 58, 59, 56, 63, 80, 78, 69,
      77, 82, 96,
    ],
    [
      15, 13, 17, 21, 25, 20, 25, 32, 29, 27, 30, 38, 40, 34, 37, 55, 47, 43,
      45, 51, 60,
    ],
  ),
};
const titles = {
  plan: "Monthly spend",
  area: "Active users",
};
const labels: Record<GraphKind, readonly [string, string]> = {
  plan: ["Actual", "Plan"],
  area: ["Current", "Previous"],
};
const X = 12,
  W = 376,
  B = 224,
  T = 22,
  H = B - T;

function smooth(p: number[][]) {
  let s = "M" + p[0].join(" ");
  for (let i = 1; i < p.length; i++) {
    const [x, y] = p[i],
      [a, b] = p[i - 1],
      c = (a + x) / 2;
    s += " C" + c + " " + b + " " + c + " " + y + " " + x + " " + y;
  }
  return s;
}
function marker(x: number, y: number, color: string) {
  return (
    <g
      className="gk-marker"
      style={{ transform: "translate(" + x + "px," + y + "px)" }}
    >
      <circle r="17" fill={color} opacity=".16" />
      <circle r="9" fill={color} opacity=".32" />
      <circle r="5" stroke={color} strokeWidth="3.2" fill="white" />
    </g>
  );
}
function tint(r: number) {
  const stops = [
    [99, 108, 248],
    [108, 140, 255],
    [68, 205, 212],
    [250, 207, 108],
    [249, 126, 88],
    [255, 172, 77],
  ];
  const z = min(4.999, max(0, r * 7.52 + (r > 0.29 ? 0.5 : 0))),
    i = Math.floor(z);
  return (
    "rgb(" +
    stops[i]
      .map((v, j) => round(v + (stops[i + 1][j] - v) * (z - i)))
      .join(",") +
    ")"
  );
}
const DotColumn = React.memo(function DotColumn({
  count,
  cx,
  color,
}: {
  count: number;
  cx: number;
  color: string;
}) {
  return (
    <>
      {Array.from({ length: count + 1 }, (_, j) => (
        <circle
          key={j}
          cx={cx}
          cy={B - j * 5}
          r={j === count ? 1.98 : 1.63}
          fill={color}
          opacity={0.04 + 0.96 * ((j + 1) / (count + 1)) ** 1.9}
        />
      ))}
    </>
  );
});
function Drawing({
  kind,
  data,
  active,
  uid,
  dark,
}: {
  kind: GraphKind;
  data: readonly Point[];
  active: number;
  uid: string;
  dark: boolean;
}) {
  const n = data.length,
    vals = data.map((d) => d.value ?? 0),
    other = data.map((d) => d.compare ?? 0);
  const hi = max(1, ...vals, ...other) * (kind === "plan" ? 0.97 : 1.05);

  const x = (i: number) => X + W * (n === 1 ? 0.5 : i / (n - 1)),
    y = (v: number) => B - (v / hi) * H;
  const grid = dark ? "#282833" : "#e8ebf0",
    muted = dark ? "#a5a5b6" : "#9296a4";
  const selected = active >= 0,
    at = selected
      ? active
      : max(
          0,
          data.reduce((a, d, i) => (d.value == null ? a : i), -1),
        );
  const guide = (cx: number) => (
    <path
      className="gk-guide"
      style={{
        transform: "translateX(" + cx + "px)",
        opacity: selected ? 0.62 : 0,
      }}
      stroke={muted}
      strokeDasharray="2 4"
      d="M0 6V224"
    />
  );
  const grad = (id: string) => "url(#" + uid + id + ")";
  const gridLines = [T, 89, 156, B].map((v) => (
    <path key={v} d={"M12 " + v + "H388"} stroke={grid} strokeDasharray="3 5" />
  ));
  if (kind === "plan") {
    const cols = 72,
      step = W / cols;
    // Interpolate only as far as the last reported measurement.
    const sample = (a: number[], u: number) => {
      const i = Math.floor(u);
      return a[i] + ((a[i + 1] ?? a[i]) - a[i]) * (u - i);
    };
    const ink = tint(at / max(1, n - 1));
    return (
      <>
        <defs>
          <pattern
            id={uid + "grid"}
            width={step}
            height="5"
            x={X - step / 2}
            y={B - 2.5}
            patternUnits="userSpaceOnUse"
          >
            <circle cx={step / 2} cy="2.5" r="1.18" fill={grid} />
          </pattern>
          <linearGradient id={uid + "glow"}>
            <stop stopColor={ink} stopOpacity="0" />
            <stop offset=".5" stopColor={ink} stopOpacity=".22" />
            <stop offset="1" stopColor={ink} stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect
          x="9"
          y="8"
          width="382"
          height="219"
          fill={grad("grid")}
          opacity={dark ? 0.3 : 0.49}
        />
        <g className="gk-wipe">
          {Array.from({ length: cols + 1 }, (_, i) => {
            const u = n === 1 ? 0 : (i / cols) * (n - 1),
              cx = X + i * step,
              cy = y(sample(vals, u)),
              color = tint(i / cols);
            if (n === 1 && i !== cols / 2) return null;
            const actual =
              data[Math.ceil(u)]?.value != null &&
              data[Math.floor(u)]?.value != null;
            const count = round((B - cy) / 5);
            return (
              <g key={i}>
                {actual && (
                  <g
                    className="gk-dots"
                    opacity={
                      selected
                        ? 0.54 +
                          0.46 * Math.exp(-(((u - at) * step) ** 2) / 110)
                        : 1
                    }
                  >
                    <DotColumn count={count} cx={cx} color={color} />
                  </g>
                )}
                {data[Math.ceil(u)]?.compare != null && (
                  <circle
                    cx={cx}
                    cy={y(sample(other, u))}
                    r="1.48"
                    fill={muted}
                    opacity=".8"
                  />
                )}
              </g>
            );
          })}
        </g>
        {selected && (
          <rect
            x={x(at) - 12}
            y={y(vals[at])}
            width="24"
            height={B - y(vals[at])}
            fill={grad("glow")}
          />
        )}
        {guide(x(at))}
        {selected && data[at].compare != null && (
          <circle
            cx={x(at)}
            cy={y(other[at])}
            r="3.4"
            fill={dark ? "#131318" : "white"}
            stroke={muted}
            strokeWidth="1.6"
          />
        )}
        {data[at].value != null && (
          <g className="gk-pop">{marker(x(at), y(vals[at]), ink)}</g>
        )}
      </>
    );
  }
  if (kind === "area") {
    return (
      <>
        {gridLines}
        {[other, vals].map((values, i) => {
          const color = i ? "#7872ff" : "#29bcde",
            line = smooth(values.map((v, j) => [x(j), y(v)]));
          return (
            <g key={i}>
              <defs>
                <linearGradient id={uid + "a" + i} x1="0" x2="0" y1="0" y2="1">
                  <stop stopColor={color} stopOpacity=".46" />
                  <stop offset="1" stopColor={color} stopOpacity=".01" />
                </linearGradient>
              </defs>
              <g className="gk-wipe">
                <path
                  d={line + " L" + x(n - 1) + " 224 L" + x(0) + " 224Z"}
                  fill={grad("a" + i)}
                />
                <path
                  d={line}
                  fill="none"
                  stroke={color}
                  strokeWidth="3.3"
                  strokeLinecap="round"
                />
              </g>
              {marker(x(at), y(values[at]), color)}
            </g>
          );
        })}
        {guide(x(at))}
      </>
    );
  }
  return null;
}
export function GraphCard({
  kind,
  data = sampleData[kind],
  title = titles[kind],
  theme = "light",
  format = kind === "plan" ? money : number,
  series = labels[kind],
  onInspect,
  className = "",
}: GraphProps & { kind: GraphKind }) {
  const uid = "g" + React.useId().replace(/[^a-z0-9]/gi, "");
  const [hover, set] = React.useState(-1);
  const items = data;
  const n = items.length,
    last = items.reduce((a, d, i) => (d.value == null ? a : i), -1);
  const active = hover < 0 || last < 0 ? -1 : min(hover, last),
    at = active < 0 ? last : active,
    d = items[at],
    dark = theme === "dark";
  function inspect(i: number) {
    if (i === active) return;
    set(i);
    onInspect?.(items[i] ?? null);
  }
  function track(e: React.PointerEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const u = min(
      1,
      max(0, (((e.clientX - rect.left) * 400) / rect.width - X) / W),
    );
    const index = round(u * (n - 1));
    inspect(max(0, min(index, last)));
  }
  if (!d)
    return (
      <div className="gk" data-theme={theme}>
        <style>{css}</style>
        {title} · No data
      </div>
    );
  const v = d.value ?? 0,
    c = d.compare ?? 0,
    diff = v - c;
  const comparison =
    diff === 0
      ? "On plan"
      : format(abs(diff)) + (diff > 0 ? " over plan" : " under plan");
  const readout = format(v),
    sub = d.label,
    paired = kind === "area";
  const tip = paired ? format(v) + " / " + format(c) : comparison;
  const frac = n === 1 ? 0.5 : at / (n - 1);
  const maxValue =
    max(1, ...items.map((a) => max(a.value ?? 0, a.compare ?? 0))) *
    (kind === "plan" ? 0.97 : 1.05);
  const tx = min(75, max(25, 3 + 94 * frac)),
    ty = 224 - (v / maxValue) * 202;
  return (
    <article className={"gk " + className} data-theme={theme}>
      <style>{css}</style>
      <header>
        <div>
          <h3>{title}</h3>
          <div className="gk-number">{readout}</div>
        </div>
        <div className="gk-right">
          <span>{sub}</span>
          {kind === "plan" ? (
            <span className="gk-delta">
              {active < 0 ? comparison : "Plan " + format(c)}
            </span>
          ) : paired ? (
            <span className="gk-key">
              <i
                style={{ background: kind === "area" ? "#7872ff" : "#27c6a0" }}
              />
              {series[0]}
              <i
                style={{ background: kind === "area" ? "#29bcde" : "#ff9372" }}
              />
              {series[1]}
            </span>
          ) : null}
        </div>
      </header>
      <div className="gk-plot">
        <svg
          viewBox="0 0 400 240"
          role="slider"
          tabIndex={0}
          aria-label={title}
          aria-valuemin={1}
          aria-valuemax={last + 1}
          aria-valuenow={at + 1}
          aria-valuetext={d.label + ", " + readout + ", " + tip}
          onPointerMove={track}
          onPointerDown={track}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") inspect(-1);
          }}
          onPointerCancel={() => inspect(-1)}
          onBlur={() => inspect(-1)}
          onKeyDown={(e) => {
            const step = 1;
            const keys: Record<string, number> = {
              ArrowLeft: at - step,
              ArrowRight: at + step,
              ArrowUp: at - 1,
              ArrowDown: at + 1,
              Home: 0,
              End: last,
            };
            if (e.key === "Escape") inspect(-1);
            if (e.key in keys) {
              e.preventDefault();
              inspect(min(last, max(0, keys[e.key])));
            }
          }}
        >
          <Drawing
            kind={kind}
            data={items}
            active={active}
            uid={uid}
            dark={dark}
          />
        </svg>
        {active >= 0 && (
          <div
            className="gk-tip"
            style={{
              left: tx + "%",
              top: (ty < 38 ? ty + 24 : ty - 19) / 2.4 + "%",
              transform: ty < 38 ? "translateX(-50%)" : "translate(-50%,-100%)",
            }}
          >
            {tip}
          </div>
        )}
      </div>
      <footer>
        <span>{items[0].label}</span>
        {kind === "plan" && (
          <span className="gk-plan">
            Plan {format(items[n - 1].compare ?? 0)}
          </span>
        )}
        <span>{items[n - 1].label}</span>
      </footer>
    </article>
  );
}
export function DotPlanChart(p: GraphProps) {
  return <GraphCard {...p} kind="plan" />;
}
export function AreaChart(p: GraphProps) {
  return <GraphCard {...p} kind="area" />;
}

export default DotPlanChart;
const css = `
.gk{--motion:170ms cubic-bezier(.22,.76,.28,1);transition:background-color .3s,color .3s,box-shadow .25s}
.gk-marker,.gk-guide{transition:transform var(--motion),opacity .18s}
.gk-marker circle,.gk-plot circle,.gk-plot rect,.gk-dots,.gk-plot text{transition:cx var(--motion),cy var(--motion),x var(--motion),y var(--motion),height var(--motion),fill var(--motion),stroke var(--motion),opacity .2s}
.gk-marker circle:first-child{transform-origin:0 0;transition:transform .24s,opacity .24s,fill .18s}
.gk-plot:is(:hover,:focus-within) .gk-marker circle:first-child{transform:scale(1.22);opacity:.21}
.gk .gk-tip,.gk .fx-tip{transition:left var(--motion),top var(--motion),transform var(--motion),opacity .19s;animation:gk-enter .16s ease-out both}
.gk button,.gk select,.gk-delta{transition:background-color .2s,box-shadow .2s,transform .18s,color .18s}
.gk button:hover,.gk select:hover{box-shadow:0 0 0 3px #8f99a319;transform:translateY(-1px)}
.gk button:active{transform:scale(.95)}
.gk .geo-map span{transition:opacity .19s}
.gk .geo-map span:before{content:"";position:absolute;top:145%;left:50%;border-radius:100%;width:24px;height:24px;border:1px solid #32de87;animation:gk-ping 2.7s ease-out infinite}
@keyframes gk-ping{0%{transform:translate(-50%,-50%) scale(.55);opacity:.65}70%,100%{transform:translate(-50%,-50%) scale(1.75);opacity:0}}
@keyframes gk-enter{from{opacity:0;translate:0 3px}}
@media(hover:hover){.gk:hover{box-shadow:0 14px 40px -16px #12172a26,inset 0 0 0 1px #9296b532}}

.gk{color-scheme:light;--ink:#191b24;--muted:#717682;--paper:#fff;--soft:#f3f4f7;--line:#1720360c;color:var(--ink);background:var(--paper);border-radius:26px;box-shadow:0 2px 3px #12234003,0 10px 36px -14px #30395812,inset 0 0 0 1px var(--line);width:100%;box-sizing:border-box;container-type:inline-size;font:500 14px/1.3 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;font-variant-numeric:tabular-nums;user-select:none}
.gk[data-theme=dark]{color-scheme:dark;--ink:#f6f6fa;--muted:#a1a2b2;--paper:#101016;--soft:#202029;--line:#ffffff12}
.gk header,.gk footer{display:flex;align-items:center;justify-content:space-between;gap:8px}
.gk header{padding:5.8cqw 6cqw 1.8cqw}
.gk h3{margin:0;font-size:3.55cqw;line-height:1.4;font-weight:500;color:var(--muted);letter-spacing:-.02em}
.gk-number{font-size:8.1cqw;letter-spacing:-.058em;line-height:1.15;margin-top:1.1cqw;font-weight:600}
.gk-right{display:grid;text-align:right;justify-items:end;gap:2cqw;color:var(--muted);font-size:3cqw}
.gk-delta,.gk-tip{border-radius:100px;font-weight:550;font-size:2.95cqw;padding:1.15cqw 2cqw}
.gk-delta{background:var(--soft);color:var(--ink)}
.gk-key,.gk-plan{display:flex;align-items:center;gap:1cqw}
.gk-key i{width:1.85cqw;height:1.85cqw;border-radius:100%}
.gk-key i:nth-child(2){margin-left:1.3cqw}
.gk-plot{margin:0 3.5cqw;position:relative}
.gk-plot svg{width:100%;height:auto;display:block;touch-action:pan-y;cursor:crosshair;overflow:visible}
.gk svg:focus-visible{outline:2px solid var(--ink);outline-offset:3px;border-radius:8px}
.gk button:focus-visible,.gk select:focus-visible{outline:2px solid var(--ink);outline-offset:2px}
.gk-tip{position:absolute;pointer-events:none;background:#191924ec;color:white;max-width:52%;box-shadow:0 3px 12px #0002;line-height:1.3;text-align:center;backdrop-filter:blur(10px)}
.gk[data-theme=dark] .gk-tip{background:#30303ae8;box-shadow:inset 0 0 0 1px #fff1}
.gk footer{padding:0 6cqw 5cqw;font-size:3cqw;color:var(--muted);min-height:4cqw}
.gk-plan:before{content:"";width:4cqw;border-bottom:2px dotted currentColor}
.gk-wipe{animation:gk-wipe 1.05s cubic-bezier(.26,.05,.26,1) both}
.gk-pop{animation:gk-fade .32s .82s both}

.gk-col{animation:gk-up .62s cubic-bezier(.24,.78,.23,1) both;transition:opacity .15s}

@keyframes gk-wipe{from{clip-path:inset(-4% 100% -4% -4%)}to{clip-path:inset(-4%)}}
@keyframes gk-up{from{transform:scaleY(.001)}}

@keyframes gk-fade{from{opacity:0}}
@media(prefers-reduced-motion:reduce){.gk,.gk *,.gk *:before,.gk *:after{animation:none!important;transition:none!important}}
`;
// Curated comparison charts. Supply series ordered by time, with matching labels.
export interface SeriesSet {
  label: string;
  data: readonly Point[];
}
type FocusProps = {
  sets?: readonly SeriesSet[];
  title?: string;
  theme?: "dark" | "light";
  format?: (n: number) => string;
  className?: string;
  onInspect?: (point: Point | null) => void;
};
const dollars = (n: number) => "$" + number(n);
const group = (names: string, v: number[], c: number[]) =>
  names.split(" ").map((label, i) => ({ label, value: v[i], compare: c[i] }));
const growthSets = [
  {
    label: "Revenue",
    data: group(
      "Jun Jul Aug Sep Oct Nov",
      [24300, 25000, 80600, 81500, 153200, 154002],
      [18200, 20300, 61100, 112000, 67500, 65698],
    ),
  },
  {
    label: "Profit",
    data: group(
      "Jun Jul Aug Sep Oct Nov",
      [9100, 11100, 23500, 23100, 35900, 46300],
      [7200, 8100, 19400, 31400, 25100, 23400],
    ),
  },
];
const flowSets = [
  {
    label: "Monthly",
    data: group(
      "Jan Feb Mar Apr May Jun Jul",
      [30800, 26700, 47300, 27800, 35100, 20100, 29500],
      [17800, 15400, 13453, 15200, 24200, 14500, 14900],
    ),
  },
  {
    label: "Yearly",
    data: group(
      "2020 2021 2022 2023 2024 2025 2026",
      [123000, 184000, 172000, 256000, 312000, 387000, 481000],
      [79000, 126000, 135000, 114000, 246000, 210000, 291000],
    ),
  },
];
function FocusChart({
  bars,
  sets = bars ? flowSets : growthSets,
  title = bars ? "Cash flow" : "Annual growth",
  theme = "dark",
  format = dollars,
  className = "",
  onInspect,
}: FocusProps & { bars: boolean }) {
  const uid = "focus" + React.useId().replace(/[^a-z0-9]/gi, ""),
    ref = (s: string) => "url(#" + uid + s + ")";
  const [index, choose] = React.useState(0),
    [cursor, pick] = React.useState(-1);
  const set = sets[index] ?? sets[0],
    data = set?.data ?? [],
    n = data.length;
  if (!n) return <div>No data</div>;
  const current =
    cursor < 0
      ? bars
        ? data.reduce(
            (k, d, i) => ((d.value ?? 0) > (data[k].value ?? 0) ? i : k),
            0,
          )
        : n - 1
      : min(cursor, n - 1);
  const selected = data[current],
    v = selected.value ?? 0,
    c = selected.compare ?? 0;
  const dark = theme === "dark",
    start = 46,
    end = 384,
    step = (end - start) / n;
  const maxV = max(1, ...data.map((d) => max(d.value ?? 0, d.compare ?? 0)));
  const unit = 10 ** Math.floor(Math.log10(maxV)),
    top = (Math.ceil((maxV / unit) * 2) * unit) / 2;
  const xx = (i: number) =>
    bars
      ? start + step * (i + 0.5)
      : start + ((end - start - 5) * i) / max(1, n - 1);
  const yy = (v: number) => 210 - (v / top) * 172;
  const sx = xx(current),
    sy = yy(v);
  const setActive = (i: number) => {
    if (i === cursor) return;
    pick(i);
    onInspect?.(data[i] ?? null);
  };
  const track = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect(),
      u = (((e.clientX - r.left) / r.width) * 400 - start) / (end - start);
    setActive(
      max(0, min(n - 1, bars ? Math.floor(u * n) : round(u * (n - 1)))),
    );
  };
  const choice = (i: number) => {
    choose(i);
    setActive(-1);
  };
  const readout = bars ? v - c : v,
    tipLeft = sx > 237;
  return (
    <article
      className={"gk fx " + className}
      data-theme={theme}
      data-bars={bars}
    >
      <style>{css + fx}</style>
      <header>
        <div>
          <h3>{title}</h3>
          <div className="gk-number">{format(readout)}</div>
        </div>
        {bars ? (
          <div className="fx-options">
            {sets.map((s, i) => (
              <button
                key={i}
                aria-pressed={set === s}
                onClick={() => choice(i)}
              >
                {s.label}
              </button>
            ))}
          </div>
        ) : (
          <select
            value={index}
            onChange={(e) => choice(+e.target.value)}
            aria-label="Metric"
          >
            {sets.map((s, i) => (
              <option value={i} key={i}>
                {s.label}
              </option>
            ))}
          </select>
        )}
      </header>
      <div className="gk-plot">
        <svg
          viewBox="0 0 400 240"
          role="slider"
          tabIndex={0}
          aria-label={title}
          aria-valuemin={1}
          aria-valuemax={n}
          aria-valuenow={current + 1}
          aria-valuetext={selected.label + " " + format(readout)}
          onPointerMove={track}
          onPointerDown={track}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") setActive(-1);
          }}
          onBlur={() => setActive(-1)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
              e.preventDefault();
              setActive(
                max(0, min(n - 1, current + (e.key === "ArrowRight" ? 1 : -1))),
              );
            }
            if (e.key === "Escape") setActive(-1);
          }}
        >
          <defs>
            <pattern
              id={uid + "mesh"}
              width="12"
              height="12"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="3" cy="3" r=".85" fill="currentColor" opacity=".1" />
            </pattern>
            <pattern
              id={uid + "hatch"}
              width="7"
              height="7"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(-43)"
            >
              <rect width="2.5" height="7" fill="currentColor" opacity=".09" />
            </pattern>
            <linearGradient id={uid + "curve"}>
              <stop stopColor="#70ed74" />
              <stop offset=".55" stopColor="#23caba" />
              <stop offset="1" stopColor="#1385ff" />
            </linearGradient>
            <linearGradient id={uid + "bar"} x2="0" y2="1">
              <stop stopColor="#ff4200" />
              <stop offset=".38" stopColor="#ff6936" />
              <stop offset="1" stopColor={dark ? "#fff6ec" : "#ffdac4"} />
            </linearGradient>
            <linearGradient id={uid + "dim"} x2="0" y2="1">
              <stop stopColor={dark ? "#545456" : "#c8cbd2"} />
              <stop
                offset="1"
                stopColor={dark ? "#242428" : "#e8e9ee"}
                stopOpacity=".12"
              />
            </linearGradient>
            <linearGradient id={uid + "veil"} x2="0" y2="1">
              <stop stopColor="currentColor" stopOpacity=".12" />
              <stop offset="1" stopColor="currentColor" stopOpacity=".01" />
            </linearGradient>
          </defs>
          {!bars && (
            <rect x={start} y="4" width="342" height="206" fill={ref("mesh")} />
          )}
          {[0, 0.25, 0.5, 0.75, 1].map((a) => (
            <g key={a}>
              <text
                x="36"
                y={yy(top * a) + 3}
                fontSize="10"
                textAnchor="end"
                fill="currentColor"
                opacity=".6"
              >
                {Intl.NumberFormat("en", {
                  notation: "compact",
                  maximumFractionDigits: 1,
                }).format(a * top)}
              </text>
            </g>
          ))}
          <g key={index}>
            {bars ? (
              data.map((d, i) => (
                <g
                  key={i}
                  className="gk-col"
                  style={{
                    transformOrigin: "0 210px",
                    animationDelay: i * 27 + "ms",
                  }}
                >
                  {["dim", "bar"].map((fill, j) => (
                    <rect
                      key={fill}
                      className="gk-fill"
                      x={xx(i) - step * 0.445}
                      y={yy(d.value ?? 0)}
                      width={step * 0.89}
                      height={210 - yy(d.value ?? 0)}
                      rx={min(7, step * 0.14)}
                      fill={ref(fill)}
                      stroke={dark ? "#ffffff10" : "#00000006"}
                      opacity={j === 0 || i === current ? 1 : 0}
                    />
                  ))}
                </g>
              ))
            ) : (
              <g className="gk-wipe">
                {["compare", "value"].map((key, i) => {
                  const line = smooth(
                    data.map((d, j) => [
                      xx(j),
                      yy(key === "value" ? (d.value ?? 0) : (d.compare ?? 0)),
                    ]),
                  );
                  return (
                    <g key={key}>
                      <path
                        d={line + "V210H" + start + "Z"}
                        fill={ref(i ? "hatch" : "veil")}
                      />
                      <path
                        d={line}
                        fill="none"
                        stroke={i ? ref("curve") : "currentColor"}
                        strokeOpacity={i ? 1 : 0.29}
                        strokeWidth="2.8"
                        strokeLinecap="round"
                      />
                    </g>
                  );
                })}
              </g>
            )}
          </g>
          <line
            className="gk-guide"
            x1="0"
            x2="0"
            y1={bars ? sy : 14}
            y2="210"
            style={{ transform: "translateX(" + sx + "px)" }}
            stroke={bars ? "#fff" : "currentColor"}
            opacity=".35"
          />
          {!bars && (
            <circle cx={sx} cy={yy(c)} r="4" fill={dark ? "#bbb" : "#85868f"} />
          )}
          {marker(sx, sy, bars ? "#ff591e" : "#19a9f9")}
          {data.map((d, i) => (
            <text
              key={i}
              x={xx(i)}
              y="232"
              textAnchor="middle"
              fontSize="11"
              fontWeight={i === current ? 600 : 400}
              fill="currentColor"
              opacity={i === current ? 1 : 0.56}
            >
              {d.label}
            </text>
          ))}
        </svg>
        <div
          className="fx-tip"
          style={{
            left: sx / 4 + "%",
            transform: "translate(" + (tipLeft ? "-110%" : "10%") + ",-25%)",
            top: min(60, max(13, sy / 2.4)) + "%",
          }}
        >
          <strong>{selected.label}</strong>
          <span>
            {bars ? "Inflow" : set.label}
            <b>{format(v)}</b>
          </span>
          <span>
            {bars ? "Outflow" : "Previous"}
            <b>{format(c)}</b>
          </span>
        </div>
      </div>
      <footer>
        <span>{bars ? "Net cash flow" : "Compared with prior period"}</span>
        <span>
          {bars ? selected.label : (v >= c ? "+" : "−") + format(abs(v - c))}
        </span>
      </footer>
    </article>
  );
}
export function GrowthChart(p: FocusProps) {
  return <FocusChart {...p} bars={false} />;
}
export function GlowCashChart(p: FocusProps) {
  return <FocusChart {...p} bars />;
}
const fx = `
.fx[data-bars=true][data-theme=dark]{background:radial-gradient(ellipse at 45% 20%,#343436,#171719 68%)}
.fx .fx-options{display:flex;gap:1cqw}
.fx .fx-options button,.fx select{font:inherit;font-size:2.95cqw;cursor:pointer;border:1px solid #8e8e922f;background:var(--soft);color:var(--ink);border-radius:50px;padding:1.4cqw 2.6cqw}
.fx .fx-options button[aria-pressed=true]{background:#fe5618;color:white}
/* The metric select was the one raw control on the card: the platform's
   own caret and focus ring inside a pill the rest of the kit draws by
   hand, and on a dark card the popup menu is only legible because .gk
   declares color-scheme. It draws its own caret now, in ink, with the
   room kept for it, and sizes in cqw like everything else here so it
   stays a pill at every card width. The option list is painted too:
   some platforms ignore the scheme for the popup. */
.fx select{appearance:none;-webkit-appearance:none;padding:1.4cqw 6.6cqw 1.4cqw 3.2cqw;max-width:42cqw;text-overflow:ellipsis;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23191b24' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");background-position:calc(100% - 2.9cqw) 52%;background-size:2.2cqw auto;background-repeat:no-repeat}
.fx[data-theme=dark] select{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23f6f6fa' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")}
.fx select option{background:var(--paper);color:var(--ink)}
.fx .fx-tip{position:absolute;width:34%;pointer-events:none;color:var(--ink);background:color-mix(in srgb,var(--soft) 76%,transparent);border:1px solid #98989e33;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-radius:2.5cqw;padding:2.25cqw;box-shadow:0 6px 16px #0001;font-size:2.52cqw}
.fx .fx-tip strong{font-weight:500;opacity:.7}
.fx .fx-tip span{display:flex;justify-content:space-between;margin-top:.7cqw}
.fx .fx-tip b{font-weight:550}
.fx footer{padding-top:2cqw}
`;
export type City = { label: string; lat: number; lon: number; value: number };
export const sampleCities: City[] = [
  { label: "Amsterdam", lat: 52.37, lon: 4.9, value: 14820 },
  { label: "Mumbai", lat: 19.08, lon: 72.88, value: 21360 },
  { label: "Tokyo", lat: 35.68, lon: 139.69, value: 17642 },
  { label: "Sydney", lat: -33.87, lon: 151.21, value: 8921 },
  { label: "São Paulo", lat: -23.55, lon: -46.64, value: 10288 },
  { label: "New York", lat: 40.71, lon: -74.01, value: 19625 },
];
// Simplified coastlines for an illustrative dot globe, not a geographic boundary dataset.
const coasts = [
  "-17,15 -16,23 -6,35 9,37 12,32 21,32 30,31 34,23 43,11 51,12 49,6 42,-2 39,-11 40,-16 34,-25 28,-33 18,-35 12,-23 12,-15 8,-4 10,4 4,6 -4,5 -11,7",
  "-9,36 -9,44 -2,44 -5,48 3,51 9,54 13,55 22,55 30,60 22,61 18,57 13,56 5,59 8,64 21,70 32,71 42,66 57,70 66,68 71,73 84,75 101,78 114,73 130,72 146,72 159,69 179,68 179,62 162,60 157,51 155,60 145,59 139,53 141,47 131,42 128,34 123,39 118,39 123,31 119,25 109,20 106,17 109,11 105,9 100,14 104,2 99,5 96,17 89,22 86,21 80,13 77,8 72,18 67,24 58,26 50,29 56,23 51,16 44,13 39,22 35,31 35,36 26,37 28,41 39,41 37,45 31,45 29,41 23,36 19,41 13,45 17,39 13,38 9,44 3,43 0,39",
  "-168,65 -160,71 -145,70 -134,68 -121,70 -108,68 -96,72 -85,69 -91,63 -94,57 -86,54 -80,52 -78,59 -68,62 -61,54 -56,50 -65,49 -61,45 -69,44 -74,40 -76,35 -81,31 -80,25 -84,28 -87,30 -94,29 -98,23 -96,18 -91,19 -87,22 -88,16 -82,9 -78,9 -80,7 -86,11 -92,15 -101,18 -106,23 -114,31 -117,32 -123,40 -125,48 -132,54 -136,58 -148,61 -164,55 -157,59 -165,61",
  "-80,8 -73,12 -62,10 -52,4 -48,0 -40,-3 -35,-6 -40,-18 -43,-23 -52,-29 -58,-37 -65,-43 -68,-51 -65,-55 -74,-53 -75,-42 -71,-30 -70,-19 -78,-10 -81,-4",
  "-73,79 -59,83 -22,83 -12,78 -23,70 -42,59 -51,62 -56,74",
  "113,-22 122,-17 130,-12 137,-16 142,-10 146,-19 153,-27 150,-36 142,-39 133,-32 124,-33 115,-35",
  "47,-25 44,-23 44,-17 50,-12 50,-18",
  "-6,50 -2,50 2,53 -3,56 -2,59 -6,58 -5,54",
  "-11,51 -6,51 -6,55 -10,55",
  "-24,64 -14,63 -13,66 -23,67",
  "130,31 140,36 141,42 145,44 143,39 137,33",
  "95,5 106,-5 115,-8 106,-9",
  "108,1 116,7 119,0 114,-4 109,-3",
  "131,-2 143,-3 151,-10 138,-8",
  "166,-46 178,-37 175,-42 169,-47",
  "121,19 125,10 122,7 119,13",
  "-81,23 -74,21 -79,20",
  "-108,73 -95,81 -80,81 -74,73 -85,70",
];
function landPoints() {
  const polys = coasts.map((path) =>
    path.split(" ").map((pair) => pair.split(",").map(Number)),
  );
  const dots: number[][] = [],
    rad = Math.PI / 180;
  for (let lat = -56; lat < 84; lat += 1.42) {
    const c = Math.cos(lat * rad);
    for (let lon = -180; lon < 180; lon += 1.42 / c) {
      if (
        polys.some((p) => {
          let inside = false;
          for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
            const [x, y] = p[i],
              [u, v] = p[j];
            if (
              y > lat !== v > lat &&
              lon < ((u - x) * (lat - y)) / (v - y) + x
            )
              inside = !inside;
          }
          return inside;
        })
      )
        dots.push([
          c * Math.cos(lon * rad),
          c * Math.sin(lon * rad),
          Math.sin(lat * rad),
        ]);
    }
  }
  return dots;
}
let globeDots: number[][] | undefined;
export function TrafficGlobe({
  cities = sampleCities,
  theme = "dark",
  title = "Global traffic",
  className = "",
  onChange,
}: {
  cities?: readonly City[];
  theme?: "light" | "dark";
  title?: string;
  className?: string;
  onChange?: (c: City) => void;
}) {
  const [index, select] = React.useState(0),
    city = cities[index] ?? cities[0];
  const ref = React.useRef<HTMLCanvasElement>(null),
    pin = React.useRef<HTMLSpanElement>(null),
    drag = React.useRef<{ x: number; time: number; velocity: number } | null>(
      null,
    ),
    cam = React.useRef({ lon: 0, lat: 24, target: 0, tilt: 24, frame: 0 });
  const draw = React.useRef(() => {});
  React.useEffect(() => {
    if (!city) return;
    const canvas = ref.current!,
      ctx = canvas.getContext("2d")!,
      view = cam.current,
      rad = Math.PI / 180;
    const dots = (globeDots ??= landPoints());
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    view.target =
      view.lon + ((((city.lon - view.lon) % 360) + 540) % 360) - 180;
    view.tilt = city.lat - 21;
    let previous = 0;
    function render() {
      cancelAnimationFrame(view.frame);
      view.frame = 0;
      const now = performance.now(),
        dt = Math.min(48, Math.max(1, now - previous));
      previous = now;
      const dx = view.target - view.lon,
        dy = view.tilt - view.lat;
      const rate = reduced ? 1 : 1 - Math.exp(-dt / (drag.current ? 34 : 117));
      view.lon += dx * rate;
      view.lat += dy * rate;
      const w = canvas.width,
        h = canvas.height,
        r = Math.min(w * 0.72, h * 1.67),
        ox = w * 0.5,
        oy = r + h * 0.07;
      const a = view.lon * rad,
        b = view.lat * rad,
        ca = Math.cos(a),
        sa = Math.sin(a),
        cb = Math.cos(b),
        sb = Math.sin(b);
      ctx.clearRect(0, 0, w, h);
      const glow = ctx.createRadialGradient(ox, oy, r * 0.48, ox, oy, r);
      glow.addColorStop(0, "#00be7300");
      glow.addColorStop(0.93, "#00db7111");
      glow.addColorStop(1, "#00db7100");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(ox, oy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = theme === "dark" ? "#22ea89" : "#009f69";
      for (const [u, v, z] of dots) {
        const front = u * ca + v * sa,
          depth = front * cb + z * sb;
        if (depth <= 0) continue;
        const x = ox + (v * ca - u * sa) * r,
          y = oy - (z * cb - front * sb) * r;
        if (x < 0 || x > w || y > h) continue;
        ctx.globalAlpha = 0.21 + 0.79 * depth;
        ctx.beginPath();
        ctx.ellipse(
          x,
          y,
          r * 0.0075,
          r * 0.0075 * (0.18 + 0.82 * depth),
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      const lon = (city.lon - view.lon) * rad,
        lat = city.lat * rad,
        front = Math.cos(lat) * Math.cos(lon);
      const x = ox + Math.cos(lat) * Math.sin(lon) * r,
        y = oy - (Math.sin(lat) * cb - front * sb) * r;
      if (pin.current) {
        pin.current.style.left = (100 * x) / w + "%";
        pin.current.style.top = (100 * y) / h + "%";
        pin.current.style.opacity =
          front * cb + Math.sin(lat) * sb > 0 && x > 0 && x < w && y < h
            ? "1"
            : "0";
      }
      if (Math.abs(dx) + Math.abs(dy) > 0.025)
        view.frame = requestAnimationFrame(render);
    }
    draw.current = render;
    const resize = () => {
      const scale = Math.min(2, devicePixelRatio);
      canvas.width = Math.max(1, canvas.clientWidth * scale);
      canvas.height = Math.max(1, canvas.clientHeight * scale);
      render();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(view.frame);
    };
  }, [city, theme]);
  if (!city) return null;
  const go = (i: number) => {
    const j = (i + cities.length) % cities.length;
    select(j);
    onChange?.(cities[j]);
    if (j === index) {
      cam.current.target =
        cam.current.lon +
        ((((city.lon - cam.current.lon) % 360) + 540) % 360) -
        180;
      cam.current.tilt = city.lat - 21;
      draw.current();
    }
  };
  return (
    <article className={"gk geo " + className} data-theme={theme}>
      <style>{css + geo}</style>
      <header>
        <div>
          <h3>{title}</h3>
          <div className="gk-number">{number(city.value)}</div>
        </div>
        <div className="geo-choices">
          <button aria-label="Previous city" onClick={() => go(index - 1)}>
            ‹
          </button>
          <select
            aria-label="City"
            value={city.label}
            onChange={(e) => go(e.target.selectedIndex)}
          >
            {cities.map((c) => (
              <option key={c.label}>{c.label}</option>
            ))}
          </select>
          <button aria-label="Next city" onClick={() => go(index + 1)}>
            ›
          </button>
        </div>
      </header>
      <div className="geo-map">
        <canvas
          ref={ref}
          aria-label={city.label + " · " + number(city.value)}
          role="img"
          onPointerDown={(e) => {
            drag.current = { x: e.clientX, time: e.timeStamp, velocity: 0 };
            cam.current.target = cam.current.lon;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d) return;
            const delta =
              ((d.x - e.clientX) * 130) / e.currentTarget.clientWidth;
            d.velocity =
              0.6 * d.velocity + (0.4 * delta) / max(6, e.timeStamp - d.time);
            d.x = e.clientX;
            d.time = e.timeStamp;
            cam.current.target += delta;
            if (!cam.current.frame) draw.current();
          }}
          onPointerUp={(e) => {
            const d = drag.current;
            if (
              d &&
              e.timeStamp - d.time < 70 &&
              !matchMedia("(prefers-reduced-motion: reduce)").matches
            ) {
              cam.current.target += max(-28, min(28, d.velocity * 104));
            }
            drag.current = null;
            draw.current();
          }}
          onLostPointerCapture={() => {
            drag.current = null;
          }}
        />
        <span ref={pin}>{city.label}</span>
      </div>
    </article>
  );
}
const geo = `
.geo{overflow:hidden;grid-column:1/-1}
.geo[data-theme=dark]{background:#080c0b}
.geo header{padding:clamp(18px,4cqw,30px) clamp(20px,5cqw,36px) 0}
.geo h3{font-size:clamp(13px,3.5cqw,16px)}
.geo .gk-number{font-size:clamp(26px,6cqw,40px)}
.geo-map{position:relative;height:clamp(230px,43cqw,430px);overflow:hidden}
.geo canvas{width:100%;height:100%;touch-action:pan-y;cursor:grab;display:block}
.geo canvas:active{cursor:grabbing}
.geo-map span{position:absolute;pointer-events:none;transform:translate(-50%,-145%);padding:9px 16px;border-radius:100px;white-space:nowrap;border:1px solid #aab4af48;background:color-mix(in srgb,var(--soft) 78%,transparent);backdrop-filter:blur(12px);font-size:clamp(12px,2.5cqw,17px)}
.geo-map span:after{content:"";position:absolute;width:9px;height:9px;background:#31ed96;border:2px solid white;box-shadow:0 0 0 7px #2bff8a44,0 0 21px #2cff89;top:145%;left:50%;transform:translate(-50%,-50%);border-radius:100%}
.geo .geo-choices{display:flex;gap:4px;align-items:center}
.geo .geo-choices button,.geo select{border:1px solid #8883;border-radius:40px;background:var(--soft);color:var(--ink);font:inherit;font-size:clamp(11px,2.7cqw,14px);padding:8px;cursor:pointer}
/* The city select drew the platform's own caret inside a 40px pill with
   8px of padding all round, so the arrow sat on the last letter and a
   long city name pushed the two arrow buttons out of the header. It
   draws its own caret now, keeps the room for it, and truncates rather
   than growing. The popup list follows the card because .gk declares
   color-scheme - without it a dark card handed the browser a light
   menu and painted #f6f6fa text onto it. */
.geo select{appearance:none;-webkit-appearance:none;padding:8px 30px 8px 14px;max-width:clamp(104px,30cqw,190px);text-overflow:ellipsis;
  background-image:linear-gradient(45deg,transparent 50%,currentColor 50%),linear-gradient(135deg,currentColor 50%,transparent 50%);
  background-position:calc(100% - 15px) calc(50% + 1px),calc(100% - 10px) calc(50% + 1px);
  background-size:5px 5px,5px 5px;background-repeat:no-repeat}
.geo select option{background:var(--paper);color:var(--ink)}
.geo .geo-choices button{height:32px;width:32px;display:grid;place-content:center;font-size:21px}
`;

"use client";
import * as React from "react";

/**
 * GraphKit - four inspectable chart cards and a dotted globe.
 *
 * One family: a neutral card, one blue for the series that matters, grey for
 * whatever it is compared with. Each plot is drawn at its real pixel size, so
 * type and hairlines stay the same on a phone and on a wide screen, and the
 * reading sits in a band above the marks where it can never cover them.
 */

/** A reading. `compare` is the second series: a plan, or the period before.
 *  A null value with a numeric compare is a point that has not happened yet. */
export type Point = { label: string; value: number | null; compare?: number };
export type SeriesSet = { label: string; data: readonly Point[] };
type Theme = "light" | "dark";
type CardProps = {
  title?: string;
  theme?: Theme;
  className?: string;
  format?: (value: number) => string;
  series?: readonly [string, string];
  onInspect?: (point: Point | null) => void;
};
export type GraphProps = CardProps & { data?: readonly Point[] };
export type SetsProps = CardProps & { sets?: readonly SeriesSet[] };

const { min, max, round, abs, floor, PI } = Math;
const number = (n: number) =>
  n.toLocaleString("en-US", { maximumFractionDigits: 1 });
const compact = (n: number) =>
  Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(n);

// ── Sample data: one very well documented cat ──────────────────────────────
const zip = (labels: string[], v: number[], c: number[]): Point[] =>
  labels.map((label, i) => ({ label, value: v[i] ?? null, compare: c[i] }));
const days = (n: number, month: string) =>
  Array.from({ length: n }, (_, i) => i + 1 + " " + month);
const eaten = [
  6, 14, 20, 31, 38, 47, 52, 66, 81, 99, 112, 124, 131, 143, 150, 163, 172,
  186, 195, 208, 219,
];
export const sampleTreats = zip(
  days(31, "Oct"),
  eaten,
  Array.from({ length: 31 }, (_, i) => round(((i + 1) * 280) / 31)),
);
export const sampleNaps = zip(
  days(21, "Oct"),
  [
    21, 24, 22, 35, 38, 34, 38, 50, 52, 45, 47, 58, 59, 56, 63, 80, 78, 69, 77,
    82, 96,
  ],
  [
    15, 13, 17, 21, 25, 20, 25, 32, 29, 27, 30, 38, 40, 34, 37, 55, 47, 43, 45,
    51, 60,
  ],
);
const months = "Jun Jul Aug Sep Oct Nov".split(" ");
export const sampleHabits: SeriesSet[] = [
  {
    label: "Purrs",
    data: zip(
      months,
      [2430, 3100, 5060, 7150, 11320, 15400],
      [1820, 2630, 4110, 5200, 6350, 7570],
    ),
  },
  {
    label: "Zoomies",
    data: zip(months, [91, 131, 205, 231, 359, 463], [122, 141, 174, 214, 251, 234]),
  },
];
export const sampleJar: SeriesSet[] = [
  {
    label: "Monthly",
    data: zip(
      "Jan Feb Mar Apr May Jun Jul".split(" "),
      [308, 267, 473, 278, 351, 201, 295],
      [178, 154, 135, 152, 242, 145, 149],
    ),
  },
  {
    label: "Yearly",
    data: zip(
      "2020 2021 2022 2023 2024 2025 2026".split(" "),
      [1230, 1840, 1720, 2560, 3120, 3870, 4810],
      [790, 1260, 1350, 1140, 2460, 2100, 2910],
    ),
  },
];

// ── Shared pieces ──────────────────────────────────────────────────────────
const TOP = 46; // the readout band above the marks
const FOOT = 26; // the axis labels below them
const calm = () =>
  typeof matchMedia === "function" &&
  matchMedia("(prefers-reduced-motion: reduce)").matches;

function useWidth<T extends HTMLElement>() {
  const ref = React.useRef<T>(null);
  const [width, set] = React.useState(480);
  React.useEffect(() => {
    if (!ref.current) return;
    const seen = new ResizeObserver(([e]) => {
      if (e.contentRect.width) set(e.contentRect.width);
    });
    seen.observe(ref.current);
    return () => seen.disconnect();
  }, []);
  return [ref, width] as const;
}

/** Eases a list of numbers to its next values: from zero on arrival, and from
 *  wherever it had got to when the data changes underneath it. */
function useTween(target: number[], ms = 720) {
  const key = target.join();
  const [shown, set] = React.useState<number[]>(() => target.map(() => 0));
  const live = React.useRef(shown);
  React.useEffect(() => {
    const to = key.split(",").map(Number);
    const from = to.map((_, i) => live.current[i] ?? 0);
    const quick = calm();
    let frame = 0,
      born = 0;
    const step = (now: number) => {
      born ||= now;
      const t = quick ? 1 : min(1, (now - born) / ms);
      const e = 1 - (1 - t) ** 4;
      live.current = to.map((v, i) => from[i] + (v - from[i]) * e);
      set(live.current);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [key, ms]);
  return shown.length === target.length ? shown : target;
}

/** A round axis: the top value, and the steps up to it. */
function scale(highest: number, count = 4) {
  const raw = max(highest, 1e-9) / count,
    unit = 10 ** floor(Math.log10(raw));
  const step =
    [1, 2, 2.5, 5, 10].map((m) => m * unit).find((s) => s >= raw * 0.999) ??
    raw;
  const n = Math.ceil((highest / step) * 0.999) || 1;
  return { top: n * step, ticks: Array.from({ length: n + 1 }, (_, i) => i * step) };
}

/** Monotone cubic: smooth, and never higher or lower than the data. */
function curve(p: number[][]) {
  const n = p.length;
  if (n < 2) return n ? "M" + p[0].join() : "";
  const slope = p.slice(1).map((b, i) => (b[1] - p[i][1]) / (b[0] - p[i][0]));
  const m = p.map((_, i) => {
    if (i === 0) return slope[0];
    if (i === n - 1) return slope[n - 2];
    const a = slope[i - 1],
      b = slope[i];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  return p.slice(1).reduce((s, [x, y], i) => {
    const [u, v] = p[i],
      d = (x - u) / 3;
    return `${s}C${u + d} ${v + m[i] * d} ${x - d} ${y - m[i + 1] * d} ${x} ${y}`;
  }, "M" + p[0].join(" "));
}

function useInspect(
  data: readonly Point[],
  last: number,
  rest: number,
  onInspect?: (point: Point | null) => void,
) {
  const [cursor, set] = React.useState(-1);
  const active = min(cursor, last);
  const go = (i: number) => {
    const next = i < 0 ? -1 : min(last, i);
    if (next === active) return;
    set(next);
    onInspect?.(data[next] ?? null);
  };
  return { active, at: active < 0 ? rest : active, go };
}

type Reading = { name: string; value: string; muted?: boolean };

/** The plot: sizes itself, tracks the pointer, answers the keyboard, and puts
 *  the reading in the band above. `children` draws at the measured width. */
function Plot({
  label,
  text,
  data,
  last,
  at,
  active,
  go,
  height,
  left = 34,
  bands = false,
  reading,
  children,
}: {
  label: string;
  text: string;
  data: readonly Point[];
  last: number;
  at: number;
  active: number;
  go: (i: number) => void;
  height: number;
  left?: number;
  /** Points own a slot each (columns) instead of sitting on the edges. */
  bands?: boolean;
  reading: Reading[];
  children: (p: { x: (i: number) => number; w: number; slot: number }) => React.ReactNode;
}) {
  const [ref, w] = useWidth<HTMLDivElement>();
  const tip = React.useRef<HTMLDivElement>(null);
  const [tipWidth, setTipWidth] = React.useState(150);
  const n = data.length,
    right = w - 8,
    slot = (right - left) / (bands ? n : max(1, n - 1));
  const x = (i: number) =>
    n === 1 ? (left + right) / 2 : left + slot * (i + (bands ? 0.5 : 0));
  React.useLayoutEffect(() => {
    if (tip.current) setTipWidth(tip.current.offsetWidth);
  }, [text, w]);
  const track = (e: React.PointerEvent) => {
    const u = e.clientX - e.currentTarget.getBoundingClientRect().left - left;
    go(max(0, min(last, bands ? floor(u / slot) : round(u / slot))));
  };
  // Label as many points as fit; the last always, its close neighbours never.
  const every = max(1, Math.ceil(58 / slot));
  const tipX = max(0, min(w - tipWidth, x(at) - tipWidth / 2));
  return (
    <div ref={ref} className="gk-plot" style={{ height }}>
      <svg
        width="100%"
        height={height}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={1}
        aria-valuemax={last + 1}
        aria-valuenow={at + 1}
        aria-valuetext={text}
        onPointerMove={track}
        onPointerDown={track}
        onPointerLeave={(e) => e.pointerType === "mouse" && go(-1)}
        onPointerCancel={() => go(-1)}
        onBlur={() => go(-1)}
        onKeyDown={(e) => {
          const to: Record<string, number> = {
            ArrowLeft: at - 1,
            ArrowDown: at - 1,
            ArrowRight: at + 1,
            ArrowUp: at + 1,
            Home: 0,
            End: last,
          };
          if (e.key === "Escape") go(-1);
          else if (e.key in to) {
            e.preventDefault();
            go(max(0, to[e.key]));
          }
        }}
      >
        {children({ x, w, slot })}
        {data.map((d, i) =>
          (n - 1 - i) % every === 0 ? (
            <text
              key={i}
              x={max(18, min(w - 16, x(i)))}
              y={height - 6}
              textAnchor="middle"
              className="gk-axis"
              data-on={i === at || undefined}
            >
              {d.label}
            </text>
          ) : null,
        )}
      </svg>
      <div
        ref={tip}
        className="gk-tip"
        data-live={active >= 0 || undefined}
        style={{ transform: `translateX(${tipX}px)` }}
      >
        <span>{data[at].label}</span>
        {reading.map((r) => (
          <span key={r.name}>
            <i data-muted={r.muted || undefined} />
            <span className="gk-sr">{r.name} </span>
            <b>{r.value}</b>
          </span>
        ))}
      </div>
    </div>
  );
}

function Grid({
  ticks,
  y,
  w,
}: {
  ticks: number[];
  y: (v: number) => number;
  w: number;
}) {
  return (
    <>
      {ticks.map((t) => (
        <g key={t}>
          <path className="gk-line" d={`M34 ${round(y(t)) + 0.5}H${w - 8}`} />
          <text className="gk-axis" x="26" y={y(t) + 4} textAnchor="end">
            {compact(abs(t))}
          </text>
        </g>
      ))}
    </>
  );
}

function Dot({ x, y, muted }: { x: number; y: number; muted?: boolean }) {
  return (
    <g
      className="gk-marker"
      data-muted={muted || undefined}
      style={{ transform: `translate(${x}px,${y}px)` }}
    >
      {!muted && <circle r="11" className="gk-halo" />}
      <circle r={muted ? 4 : 5.5} />
    </g>
  );
}

const Guide = ({ x, bottom }: { x: number; bottom: number }) => (
  <path
    className="gk-guide"
    style={{ transform: `translateX(${x}px)` }}
    d={`M0 ${TOP - 8}V${bottom}`}
  />
);

function Card({
  title,
  theme,
  className = "",
  value,
  delta,
  note,
  aside,
  legend,
  data,
  names,
  format,
  children,
}: {
  title: string;
  theme: Theme;
  className?: string;
  value: string;
  delta?: number;
  note: string;
  aside?: React.ReactNode;
  legend?: React.ReactNode;
  data: readonly Point[];
  names: readonly [string, string];
  format: (n: number) => string;
  children: React.ReactNode;
}) {
  return (
    <article className={"gk " + className} data-theme={theme}>
      <style>{css}</style>
      <header>
        <div>
          <h3>{title}</h3>
          <div className="gk-number">{value}</div>
          <p>
            {delta != null && (
              <svg viewBox="0 0 12 12" aria-hidden="true">
                <path
                  d={
                    delta === 0
                      ? "M2 6h8"
                      : delta > 0
                        ? "M3 9l6-6M4.5 3H9v4.5"
                        : "M3 3l6 6M9 4.5V9H4.5"
                  }
                />
              </svg>
            )}
            {note}
          </p>
        </div>
        {aside}
      </header>
      {children}
      {legend && <footer>{legend}</footer>}
      <table className="gk-sr">
        <caption>{title}</caption>
        <thead>
          <tr>
            <th>Point</th>
            <th>{names[0]}</th>
            <th>{names[1]}</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.label}>
              <th>{d.label}</th>
              <td>{d.value == null ? "None yet" : format(d.value)}</td>
              <td>{d.compare == null ? "" : format(d.compare)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </article>
  );
}

const Key = ({ names, plan }: { names: readonly [string, string]; plan?: boolean }) => (
  <>
    <span>
      <i />
      {names[0]}
    </span>
    <span>
      <i data-muted data-plan={plan || undefined} />
      {names[1]}
    </span>
  </>
);

function Tabs({
  sets,
  index,
  choose,
  label,
}: {
  sets: readonly SeriesSet[];
  index: number;
  choose: (i: number) => void;
  label: string;
}) {
  return (
    <div className="gk-tabs" role="group" aria-label={label}>
      {sets.map((s, i) => (
        <button
          key={s.label}
          type="button"
          aria-pressed={i === index}
          onClick={() => choose(i)}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}

const useId = () => "gk" + React.useId().replace(/[^a-z0-9]/gi, "");
const lastRead = (data: readonly Point[]) =>
  data.reduce((a, d, i) => (d.value == null ? a : i), -1);
const Empty = ({ title, theme }: { title: string; theme: Theme }) => (
  <article className="gk" data-theme={theme}>
    <style>{css}</style>
    <header>
      <div>
        <h3>{title}</h3>
        <p>No data yet</p>
      </div>
    </header>
  </article>
);

// ── Dot plan ───────────────────────────────────────────────────────────────
export function DotPlanChart(p: GraphProps) {
  const data = p.data ?? sampleTreats;
  return lastRead(data) < 0 ? (
    <Empty title={p.title ?? "Treats this month"} theme={p.theme ?? "light"} />
  ) : (
    <DotPlan {...p} data={data} />
  );
}
function DotPlan({
  data,
  title = "Treats this month",
  theme = "light",
  className,
  format = number,
  series = ["Eaten", "Plan"],
  onInspect,
}: GraphProps & { data: readonly Point[] }) {
  const last = lastRead(data);
  const { active, at, go } = useInspect(data, last, last, onInspect);
  const values = useTween(data.map((d) => d.value ?? 0));
  const height = 272,
    base = height - FOOT;
  const top = max(1, ...data.map((d) => max(d.value ?? 0, d.compare ?? 0)));
  const y = (v: number) => base - (v / top) * (base - TOP - 6);
  const v = data[at].value ?? 0,
    plan = data[at].compare,
    diff = plan == null ? undefined : v - plan;
  const note =
    diff == null
      ? data[at].label
      : diff === 0
        ? "On plan"
        : `${format(abs(diff))} ${diff > 0 ? "over" : "under"} plan`;
  return (
    <Card
      {...{ title, theme, className, data, format, note, delta: diff }}
      names={series}
      value={format(v)}
      legend={<Key names={series} plan />}
    >
      <Plot
        label={title}
        text={`${data[at].label}: ${format(v)}. ${note}`}
        {...{ data, last, at, active, go, height }}
        left={2}
        bands
        reading={[
          { name: series[0], value: format(v) },
          ...(plan == null
            ? []
            : [{ name: series[1], value: format(plan), muted: true }]),
        ]}
      >
        {({ x, slot }) => {
          const pitch = max(6.5, min(9, slot * 0.7)),
            r = min(pitch * 0.38, slot * 0.38),
            rows = floor((base - TOP) / pitch);
          const line = data
            .map((d, i) => (d.compare == null ? "" : `${x(i)} ${y(d.compare)}`))
            .filter(Boolean);
          return (
            <>
              {data.map((d, i) => {
                const lit = d.value == null ? 0 : round((base - y(values[i])) / pitch);
                return (
                  <g
                    key={i}
                    className="gk-column"
                    opacity={active < 0 || i === at || i > last ? 1 : 0.42}
                  >
                    {Array.from({ length: rows }, (_, j) => (
                      <circle
                        key={j}
                        cx={x(i)}
                        cy={base - 4 - j * pitch}
                        r={r}
                        className={j < lit ? "gk-lit" : "gk-unlit"}
                        opacity={
                          j < lit ? 0.3 + 0.7 * ((j + 1) / lit) ** 1.4 : undefined
                        }
                      />
                    ))}
                  </g>
                );
              })}
              {line.length > 1 && (
                <path className="gk-planned" d={"M" + line.join("L")} />
              )}
              <Dot x={x(at)} y={y(values[at])} />
            </>
          );
        }}
      </Plot>
    </Card>
  );
}

// ── Area ───────────────────────────────────────────────────────────────────
export function AreaChart(p: GraphProps) {
  const data = p.data ?? sampleNaps;
  return lastRead(data) < 0 ? (
    <Empty title={p.title ?? "Naps taken"} theme={p.theme ?? "light"} />
  ) : (
    <Area {...p} data={data} />
  );
}
function Area({
  data,
  title = "Naps taken",
  theme = "light",
  className,
  format = number,
  series = ["This month", "Last month"],
  onInspect,
}: GraphProps & { data: readonly Point[] }) {
  const id = useId(),
    last = lastRead(data);
  const { active, at, go } = useInspect(data, last, last, onInspect);
  const { top, ticks } = scale(
    max(1, ...data.map((d) => max(d.value ?? 0, d.compare ?? 0))),
  );
  const values = useTween(data.map((d) => d.value ?? 0)),
    before = useTween(data.map((d) => d.compare ?? 0));
  const paired = data.some((d) => d.compare != null);
  const height = 272,
    base = height - FOOT;
  const y = (v: number) => base - (v / top) * (base - TOP);
  const v = data[at].value ?? 0,
    c = data[at].compare,
    share = c ? round((v / c - 1) * 100) : undefined;
  const note =
    share == null
      ? data[at].label
      : share === 0
        ? `Same as ${series[1].toLowerCase()}`
        : `${abs(share)}% ${share > 0 ? "more" : "less"} than ${series[1].toLowerCase()}`;
  return (
    <Card
      {...{ title, theme, className, data, format, note, delta: share }}
      names={series}
      value={format(v)}
      legend={paired && <Key names={series} />}
    >
      <Plot
        label={title}
        text={`${data[at].label}: ${format(v)}. ${note}`}
        {...{ data, last, at, active, go, height }}
        reading={[
          { name: series[0], value: format(v) },
          ...(c == null
            ? []
            : [{ name: series[1], value: format(c), muted: true }]),
        ]}
      >
        {({ x, w }) => {
          const line = curve(
            data.slice(0, last + 1).map((_, i) => [x(i), y(values[i])]),
          );
          const area = `${line}V${base}H${x(0)}Z`;
          return (
            <>
              <defs>
                <linearGradient id={id + "f"} x2="0" y2="1">
                  <stop stopColor="#fff" stopOpacity=".95" />
                  <stop offset="1" stopColor="#fff" stopOpacity=".06" />
                </linearGradient>
                <mask id={id + "m"} maskUnits="userSpaceOnUse" x="0" y="0" width={w} height={height}>
                  <rect y={TOP - 10} width={w} height={base - TOP + 10} fill={`url(#${id}f)`} />
                </mask>
                <pattern id={id + "d"} width="6" height="6" patternUnits="userSpaceOnUse">
                  <circle cx="3" cy="3" r="1.25" className="gk-lit" />
                </pattern>
              </defs>
              <Grid ticks={ticks} y={y} w={w} />
              <g mask={`url(#${id}m)`}>
                <path d={area} className="gk-wash" />
                <path d={area} fill={`url(#${id}d)`} opacity=".55" />
              </g>
              {paired && (
                <path
                  className="gk-before"
                  d={curve(data.map((_, i) => [x(i), y(before[i])]))}
                />
              )}
              <Guide x={x(at)} bottom={base} />
              <path className="gk-now" d={line} />
              {c != null && <Dot muted x={x(at)} y={y(before[at])} />}
              <Dot x={x(at)} y={y(values[at])} />
            </>
          );
        }}
      </Plot>
    </Card>
  );
}

// ── Growth ─────────────────────────────────────────────────────────────────
export function GrowthChart(p: SetsProps) {
  const [index, choose] = React.useState(0);
  const sets = p.sets ?? sampleHabits,
    set = sets[index] ?? sets[0];
  if (!set?.data.length)
    return <Empty title={p.title ?? "Cat habits"} theme={p.theme ?? "dark"} />;
  return <Growth {...p} sets={sets} set={set} index={index} choose={choose} />;
}
type Chosen = SetsProps & {
  sets: readonly SeriesSet[];
  set: SeriesSet;
  index: number;
  choose: (i: number) => void;
};
function Growth({
  sets,
  set,
  index,
  choose,
  title = "Cat habits",
  theme = "dark",
  className,
  format = number,
  series = ["This year", "Last year"],
  onInspect,
}: Chosen) {
  const id = useId(),
    data = set.data,
    last = data.length - 1;
  const { active, at, go } = useInspect(data, last, last, onInspect);
  const { top, ticks } = scale(
    max(1, ...data.map((d) => max(d.value ?? 0, d.compare ?? 0))),
  );
  // The heights are eased rather than the values, so the lines glide to a new
  // metric even when its axis is a hundred times smaller.
  const now = useTween(data.map((d) => (d.value ?? 0) / top)),
    before = useTween(data.map((d) => (d.compare ?? 0) / top));
  const height = 272,
    base = height - FOOT;
  const y = (share: number) => base - share * (base - TOP);
  const v = data[at].value ?? 0,
    c = data[at].compare ?? 0,
    diff = v - c;
  const note =
    diff === 0
      ? `Same as ${series[1].toLowerCase()}`
      : `${format(abs(diff))} ${diff > 0 ? "more" : "fewer"} than ${series[1].toLowerCase()}`;
  return (
    <Card
      {...{ title, theme, className, data, format, note, delta: diff }}
      names={series}
      value={format(v)}
      aside={<Tabs sets={sets} index={index} label="Metric" choose={(i) => { go(-1); choose(i); }} />}
      legend={<Key names={series} />}
    >
      <Plot
        label={`${title}, ${set.label}`}
        text={`${data[at].label}: ${format(v)} ${set.label}. ${note}`}
        {...{ data, last, at, active, go, height }}
        reading={[
          { name: series[0], value: format(v) },
          { name: series[1], value: format(c), muted: true },
        ]}
      >
        {({ x, w }) => {
          const a = data.map((_, i) => [x(i), y(now[i])]),
            b = data.map((_, i) => [x(i), y(before[i])]);
          return (
            <>
              <defs>
                <linearGradient id={id + "g"} gradientUnits="userSpaceOnUse" x1="34" x2={w}>
                  <stop className="gk-stop" stopOpacity=".04" />
                  <stop className="gk-stop" offset="1" stopOpacity=".3" />
                </linearGradient>
              </defs>
              <Grid ticks={ticks} y={(t) => y(t / top)} w={w} />
              {/* The gap between the years, filled: that is the growth. */}
              <path
                d={`${curve(a)}L${curve([...b].reverse()).slice(1)}Z`}
                fill={`url(#${id}g)`}
              />
              <path className="gk-before" d={curve(b)} />
              <Guide x={x(at)} bottom={base} />
              <path className="gk-now" d={curve(a)} />
              <Dot muted x={x(at)} y={y(before[at])} />
              <Dot x={x(at)} y={y(now[at])} />
            </>
          );
        }}
      </Plot>
    </Card>
  );
}

// ── Glow cash ──────────────────────────────────────────────────────────────
export function GlowCashChart(p: SetsProps) {
  const [index, choose] = React.useState(0);
  const sets = p.sets ?? sampleJar,
    set = sets[index] ?? sets[0];
  if (!set?.data.length)
    return <Empty title={p.title ?? "Treat jar"} theme={p.theme ?? "dark"} />;
  return <Flow {...p} sets={sets} set={set} index={index} choose={choose} />;
}
function Flow({
  sets,
  set,
  index,
  choose,
  title = "Treat jar",
  theme = "dark",
  className,
  format = number,
  series = ["In", "Out"],
  onInspect,
}: Chosen) {
  const id = useId(),
    data = set.data,
    last = data.length - 1;
  const best = data.reduce(
    (k, d, i) =>
      (d.value ?? 0) - (d.compare ?? 0) >
      (data[k].value ?? 0) - (data[k].compare ?? 0)
        ? i
        : k,
    0,
  );
  const { active, at, go } = useInspect(data, last, best, onInspect);
  const highIn = max(1, ...data.map((d) => d.value ?? 0)),
    highOut = max(0, ...data.map((d) => d.compare ?? 0));
  // One scale for both directions, so a column down means what it does up.
  const { ticks } = scale(max(highIn, highOut), 3);
  const step = ticks[1],
    up = Math.ceil((highIn / step) * 0.999) * step,
    down = Math.ceil((highOut / step) * 0.999) * step,
    span = up + down;
  const inn = useTween(data.map((d) => (d.value ?? 0) / span)),
    out = useTween(data.map((d) => (d.compare ?? 0) / span));
  const height = 264,
    base = height - FOOT,
    full = base - TOP,
    zero = TOP + (full * up) / span;
  const v = data[at].value ?? 0,
    c = data[at].compare ?? 0,
    net = v - c;
  const all: number[] = [];
  for (let t = -down; t <= up + step / 2; t += step) all.push(t);
  const note = active < 0 ? `${data[at].label}, the best so far` : data[at].label;
  return (
    <Card
      {...{ title, theme, className, data, format, note, delta: net }}
      names={series}
      value={(net > 0 ? "+" : net < 0 ? "−" : "") + format(abs(net))}
      aside={<Tabs sets={sets} index={index} label="Range" choose={(i) => { go(-1); choose(i); }} />}
      legend={<Key names={series} />}
    >
      <Plot
        label={title}
        text={`${data[at].label}: ${series[0]} ${format(v)}, ${series[1]} ${format(c)}`}
        {...{ data, last, at, active, go, height }}
        bands
        reading={[
          { name: series[0], value: format(v) },
          { name: series[1], value: format(c), muted: true },
        ]}
      >
        {({ x, w, slot }) => {
          const wide = min(30, slot * 0.6);
          return (
            <>
              <defs>
                <linearGradient id={id + "u"} x2="0" y2="1">
                  <stop className="gk-stop" />
                  <stop className="gk-stop" offset="1" stopOpacity=".34" />
                </linearGradient>
                <filter id={id + "b"} x="-150%" y="-60%" width="400%" height="220%">
                  <feGaussianBlur stdDeviation="9" />
                </filter>
              </defs>
              <Grid ticks={all} y={(t) => zero - (t / span) * full} w={w} />
              {data.map((d, i) => {
                const h = inn[i] * full,
                  k = out[i] * full,
                  l = x(i) - wide / 2,
                  q = min(6, h),
                  s = min(6, k);
                const body = `M${l} ${zero - 1}v${-(h - q)}q0 ${-q} ${q} ${-q}h${wide - 2 * q}q${q} 0 ${q} ${q}v${h - q}z`;
                return (
                  <g key={i} className="gk-column" opacity={i === at ? 1 : 0.36}>
                    {i === at && (
                      <path d={body} className="gk-glow" filter={`url(#${id}b)`} />
                    )}
                    <path d={body} fill={`url(#${id}u)`} />
                    {h > 8 && (
                      <path
                        className="gk-cap"
                        d={`M${l + 6} ${zero - h + 0.5}h${wide - 12}`}
                      />
                    )}
                    <path
                      className="gk-out"
                      d={`M${l} ${zero + 1}v${k - s}q0 ${s} ${s} ${s}h${wide - 2 * s}q${s} 0 ${s} ${-s}v${-(k - s)}z`}
                    />
                  </g>
                );
              })}
              <path className="gk-zero" d={`M34 ${zero}H${w - 8}`} />
            </>
          );
        }}
      </Plot>
    </Card>
  );
}

export default DotPlanChart;

const css = `
.gk{--gk-accent:var(--component-accent-fill,#0071eb);--gk-glow:#0071eb;--ink:#0a0a0a;--quiet:#666;--paper:#fff;--soft:#f3f3f3;--line:#ececec;--before:#a3a3a3;--unlit:#ebebeb;color-scheme:light;color:var(--ink);background:var(--paper);border-radius:24px;box-shadow:0 0 0 1px #0000000f,0 1px 2px #0000000a,0 16px 40px -20px #00000026;width:100%;box-sizing:border-box;container-type:inline-size;font:400 13px/1.4 -apple-system,BlinkMacSystemFont,"SF Pro","Segoe UI",Roboto,sans-serif;text-align:left;user-select:none;-webkit-user-select:none;position:relative}
.gk[data-theme=dark]{--gk-accent:var(--component-accent,#4da3ff);--gk-glow:#1f8bff;--ink:#fafafa;--quiet:#a3a3a3;--paper:#111;--soft:#1f1f1f;--line:#242424;--before:#7a7a7a;--unlit:#232323;color-scheme:dark;box-shadow:0 0 0 1px #ffffff14,0 16px 40px -20px #000}
.gk *{box-sizing:border-box}
.gk header{display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:10px 16px;padding:22px 24px 0}
.gk h3{margin:0;font:inherit;font-size:14px;color:var(--quiet);letter-spacing:0;text-transform:none}
.gk p{margin:4px 0 0;font-size:13px;color:var(--quiet);display:flex;align-items:center;gap:5px}
.gk p svg{width:12px;height:12px;fill:none;stroke:var(--gk-accent);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
.gk-number{font-size:36px;font-weight:600;letter-spacing:-.035em;line-height:1.12;margin-top:4px}
.gk-plot{position:relative;margin:4px 18px 0 16px}
.gk-plot>svg{display:block;overflow:visible;touch-action:pan-y;cursor:crosshair;outline:none;border-radius:12px}
.gk-plot>svg:focus-visible{outline:2px solid var(--gk-accent);outline-offset:4px}
.gk-axis{fill:var(--quiet);font-size:11px;font-variant-numeric:tabular-nums}
.gk-axis[data-on]{fill:var(--ink);font-weight:600}
.gk-line{stroke:var(--line);fill:none}
.gk-zero{stroke:var(--before);stroke-width:1;fill:none}
.gk-now,.gk-before,.gk-planned{fill:none;stroke-linecap:round;stroke-linejoin:round}
.gk-now{stroke:var(--gk-accent);stroke-width:2.5}
.gk-before{stroke:var(--before);stroke-width:2}
.gk-planned{stroke:var(--quiet);stroke-width:1.5;stroke-dasharray:6 4}
.gk-wash{fill:var(--gk-accent);opacity:.13}
.gk-lit{fill:var(--gk-accent)}
.gk-unlit{fill:var(--unlit)}
.gk-stop{stop-color:var(--gk-accent)}
.gk-glow{fill:var(--gk-glow);opacity:.5}
.gk-cap{stroke:#fff;stroke-width:1.5;stroke-linecap:round;opacity:.75}
.gk-out{fill:var(--before)}
.gk-column{transition:opacity .2s}
.gk-guide{stroke:var(--ink);opacity:.22;fill:none;transition:transform .16s cubic-bezier(.22,.76,.28,1)}
.gk-marker{transition:transform .16s cubic-bezier(.22,.76,.28,1)}
.gk-marker circle{fill:var(--gk-accent);stroke:var(--paper);stroke-width:2.5}
.gk-marker[data-muted] circle{fill:var(--before);stroke-width:2}
.gk-marker .gk-halo{stroke:none;opacity:.2}
.gk-tip{position:absolute;top:0;left:0;display:flex;align-items:center;gap:10px;height:28px;padding:0 11px;border-radius:14px;background:var(--soft);color:var(--ink);font-size:12px;white-space:nowrap;pointer-events:none;font-variant-numeric:tabular-nums;transition:transform .16s cubic-bezier(.22,.76,.28,1),background .2s,color .2s}
.gk-tip[data-live]{background:var(--ink);color:var(--paper)}
.gk-tip>span{display:flex;align-items:center;gap:5px}
.gk b{font-weight:600}
.gk i{width:8px;height:8px;border-radius:50%;background:var(--gk-accent);flex:none}
.gk i[data-muted]{background:var(--before)}
.gk i[data-plan]{width:14px;height:0;border-radius:0;background:none;border-top:2px dashed var(--quiet)}
.gk footer{display:flex;gap:16px;flex-wrap:wrap;padding:8px 24px 20px;font-size:12px;color:var(--quiet)}
.gk footer span{display:flex;align-items:center;gap:6px}
.gk-tabs{display:flex;padding:3px;border-radius:18px;background:var(--soft)}
.gk-tabs button{appearance:none;border:0;background:none;font:inherit;font-size:13px;color:var(--quiet);height:30px;padding:0 13px;border-radius:15px;cursor:pointer;transition:background .2s,color .2s}
.gk-tabs button:hover{color:var(--ink)}
.gk-tabs button[aria-pressed=true]{background:#0071eb;color:#fff;font-weight:600}
.gk button:focus-visible,.gk select:focus-visible{outline:2px solid var(--gk-accent);outline-offset:2px}
.gk-sr{position:absolute!important;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;margin:-1px;bottom:0;left:0}
@container(max-width:380px){.gk header{padding:18px 18px 0}.gk-plot{margin:4px 12px 0 10px}.gk footer{padding:8px 18px 16px}.gk-number{font-size:31px}}
@media(prefers-reduced-motion:reduce){.gk *{animation:none!important;transition:none!important}}
`;

// ── Globe ──────────────────────────────────────────────────────────────────
export type City = { label: string; lat: number; lon: number; value: number };
export const sampleCities: City[] = [
  { label: "Istanbul", lat: 41.01, lon: 28.98, value: 21360 },
  { label: "Mumbai", lat: 19.08, lon: 72.88, value: 19625 },
  { label: "Tokyo", lat: 35.68, lon: 139.69, value: 17642 },
  { label: "Sydney", lat: -33.87, lon: 151.21, value: 8921 },
  { label: "São Paulo", lat: -23.55, lon: -46.64, value: 10288 },
  { label: "New York", lat: 40.71, lon: -74.01, value: 14820 },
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
const RAD = PI / 180;
const place = (lat: number, lon: number) => [
  Math.cos(lat * RAD) * Math.cos(lon * RAD),
  Math.cos(lat * RAD) * Math.sin(lon * RAD),
  Math.sin(lat * RAD),
];
function landPoints() {
  const shapes = coasts.map((path) =>
    path.split(" ").map((pair) => pair.split(",").map(Number)),
  );
  const land = (lat: number, lon: number) =>
    shapes.some((p) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const [x, y] = p[i],
          [u, v] = p[j];
        if (y > lat !== v > lat && lon < ((u - x) * (lat - y)) / (v - y) + x)
          inside = !inside;
      }
      return inside;
    });
  const dots: number[][] = [];
  for (let lat = -56; lat < 84; lat += 1.9)
    for (let lon = -180; lon < 180; lon += 1.9 / Math.cos(lat * RAD))
      if (land(lat, lon)) dots.push(place(lat, lon));
  return dots;
}
let globeDots: number[][] | undefined;

/** The great circle between two points, lifted off the ground in the middle. */
function arc(a: number[], b: number[]) {
  const dot = max(-1, min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])),
    angle = Math.acos(dot) || 1e-6,
    sin = Math.sin(angle) || 1e-6;
  return Array.from({ length: 41 }, (_, i) => {
    const t = i / 40,
      p = Math.sin((1 - t) * angle) / sin,
      q = Math.sin(t * angle) / sin,
      lift = 1 + Math.sin(t * PI) * angle * 0.12;
    return a.map((v, k) => (v * p + b[k] * q) * lift);
  });
}

export function TrafficGlobe({
  cities = sampleCities,
  theme = "dark",
  title = "Cats online",
  className = "",
  onChange,
}: {
  cities?: readonly City[];
  theme?: Theme;
  title?: string;
  className?: string;
  onChange?: (city: City) => void;
}) {
  const [index, select] = React.useState(0),
    at = min(index, cities.length - 1),
    city = cities[at];
  const canvas = React.useRef<HTMLCanvasElement>(null),
    tag = React.useRef<HTMLSpanElement>(null),
    // Where the globe faces, how fast it is being thrown, and the finger on it.
    view = React.useRef({ lon: -40, lat: 20, spin: 0, idle: 0 }),
    drag = React.useRef<{ x: number; y: number; moved: number } | null>(null),
    pins = React.useRef<{ i: number; x: number; y: number }[]>([]);

  React.useEffect(() => {
    const el = canvas.current,
      ctx = el?.getContext("2d");
    if (!el || !ctx || !city) return;
    const land = (globeDots ??= landPoints()),
      still = calm(),
      dark = theme === "dark";
    // Canvas cannot read the card's CSS variables, so its inks are named here.
    const blue = dark ? "77,163,255" : "0,113,235",
      dust = dark ? "#d4d4d4" : "#525252",
      paper = dark ? "#111" : "#fff";
    const spots = cities.map((c) => place(c.lat, c.lon)),
      arcs = spots.filter((_, i) => i !== at).map((s) => arc(spots[at], s));
    let frame = 0,
      before = 0,
      w = 0,
      h = 0,
      seen = true,
      settled = false;
    const cam = view.current;
    cam.idle = 0;

    const render = (now: number) => {
      const dt = min(48, now - before || 16);
      before = now;
      if (!drag.current) {
        cam.idle += dt;
        cam.lon += cam.spin * dt;
        cam.spin *= Math.exp(-dt / 420);
        if (abs(cam.spin) < 0.004) {
          // Home to the city, then sway either side of it.
          const sway = still ? 0 : Math.sin(cam.idle / 4200) * 16;
          const dx = ((((city.lon + sway - cam.lon) % 360) + 540) % 360) - 180,
            dy = max(-38, min(38, city.lat * 0.55)) - cam.lat,
            ease = still ? 1 : 1 - Math.exp(-dt / 380);
          cam.lon += dx * ease;
          cam.lat += dy * ease;
        }
      }
      const r = min(h * 0.455, w * 0.41),
        ox = w / 2,
        oy = h / 2;
      const ca = Math.cos(cam.lon * RAD),
        sa = Math.sin(cam.lon * RAD),
        cb = Math.cos(cam.lat * RAD),
        sb = Math.sin(cam.lat * RAD);
      const project = ([u, v, z]: number[]) => {
        const front = u * ca + v * sa;
        return [
          ox + (v * ca - u * sa) * r,
          oy - (z * cb - front * sb) * r,
          front * cb + z * sb,
        ];
      };
      ctx.clearRect(0, 0, w, h);
      // The ball: a lit upper left, and a thin blue atmosphere at the rim.
      const body = ctx.createRadialGradient(ox - r * 0.4, oy - r * 0.5, r * 0.1, ox, oy, r);
      body.addColorStop(0, dark ? "#262626" : "#fff");
      body.addColorStop(1, dark ? "#141414" : "#ededed");
      const air = ctx.createRadialGradient(ox, oy, r * 0.94, ox, oy, r * 1.09);
      air.addColorStop(0, `rgba(${blue},${dark ? 0.34 : 0.2})`);
      air.addColorStop(1, `rgba(${blue},0)`);
      const disc = (radius: number, fill: string | CanvasGradient) => {
        ctx.beginPath();
        ctx.arc(ox, oy, radius, 0, PI * 2);
        ctx.fillStyle = fill;
        ctx.fill();
      };
      disc(r * 1.09, air);
      disc(r, body);
      // Land, in five passes from the rim to the middle: one path per shade.
      const size = max(0.8, r * 0.0078),
        shades: Path2D[] = Array.from({ length: 5 }, () => new Path2D());
      for (const p of land) {
        const [x, y, z] = project(p);
        if (z <= 0.02) continue;
        const s = size * (0.45 + 0.55 * z),
          path = shades[min(4, floor(z * 5))];
        path.moveTo(x + s, y);
        path.arc(x, y, s, 0, PI * 2);
      }
      ctx.fillStyle = dust;
      shades.forEach((path, i) => {
        ctx.globalAlpha = 0.2 + i * 0.17;
        ctx.fill(path);
      });
      ctx.globalAlpha = 1;
      // Arcs from the chosen city, each with a light running along it.
      ctx.lineCap = "round";
      arcs.forEach((points, k) => {
        const flat = points.map(project),
          beat = still ? -1 : (((now / 2600 + k * 0.21) % 1) * 1.3) * 40;
        for (let i = 1; i < flat.length; i++) {
          const [x, y, z] = flat[i],
            [u, v] = flat[i - 1];
          // Behind the ball and inside its outline: hidden.
          if (z < 0 && Math.hypot(x - ox, y - oy) < r) continue;
          const near = max(0, 1 - abs(beat - i) / 6);
          ctx.strokeStyle = `rgba(${blue},${0.28 + near * 0.72})`;
          ctx.lineWidth = 1.2 + near * 1.3;
          ctx.beginPath();
          ctx.moveTo(u, v);
          ctx.lineTo(x, y);
          ctx.stroke();
        }
      });
      pins.current = [];
      spots.forEach((spot, i) => {
        const [x, y, z] = project(spot),
          on = i === at;
        if (on && tag.current) {
          const half = tag.current.offsetWidth / 2 + 4;
          tag.current.style.transform = `translate(${max(half, min(w - half, x))}px,${y}px) translate(-50%,-34px)`;
          tag.current.style.opacity = z > 0.12 ? "1" : "0";
        }
        if (z < 0.05) return;
        pins.current.push({ i, x, y });
        if (on && !still) {
          const t = (now / 2200) % 1;
          ctx.beginPath();
          ctx.arc(x, y, 6 + t * 20, 0, PI * 2);
          ctx.strokeStyle = `rgba(${blue},${(1 - t) * 0.7})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(x, y, on ? 6 : 3.6, 0, PI * 2);
        ctx.fillStyle = `rgb(${blue})`;
        ctx.strokeStyle = paper;
        ctx.lineWidth = 2;
        ctx.fill();
        ctx.stroke();
      });
      settled = still && !drag.current && abs(cam.spin) < 0.004;
      frame = seen && !settled ? requestAnimationFrame(render) : 0;
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };
    const size = new ResizeObserver(() => {
      const dpr = min(2, devicePixelRatio || 1);
      w = el.clientWidth;
      h = el.clientHeight;
      el.width = max(1, round(w * dpr));
      el.height = max(1, round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      wake();
    });
    const sight = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) wake();
    });
    size.observe(el);
    sight.observe(el);
    el.addEventListener("pointerdown", wake);
    el.addEventListener("pointermove", wake);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      sight.disconnect();
      el.removeEventListener("pointerdown", wake);
      el.removeEventListener("pointermove", wake);
    };
  }, [cities, city, at, theme]);

  if (!city) return <Empty title={title} theme={theme} />;
  const go = (i: number) => {
    const next = (i + cities.length) % cities.length;
    view.current.spin = 0;
    select(next);
    onChange?.(cities[next]);
  };
  return (
    <article className={"gk gk-geo " + className} data-theme={theme}>
      <style>{css + geo}</style>
      <header>
        <div>
          <h3>{title}</h3>
          <div className="gk-number">{number(city.value)}</div>
        </div>
        <div className="gk-choose">
          <button type="button" aria-label="Previous city" onClick={() => go(at - 1)}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
          </button>
          <select
            aria-label="City"
            value={at}
            onChange={(e) => go(Number(e.target.value))}
          >
            {cities.map((c, i) => (
              <option key={c.label} value={i}>
                {c.label}
              </option>
            ))}
          </select>
          <button type="button" aria-label="Next city" onClick={() => go(at + 1)}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" /></svg>
          </button>
        </div>
      </header>
      <div className="gk-map">
        <canvas
          ref={canvas}
          role="img"
          aria-label={`Globe showing ${city.label}, ${number(city.value)}`}
          onPointerDown={(e) => {
            drag.current = { x: e.clientX, y: e.clientY, moved: 0 };
            view.current.spin = 0;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d) return;
            const turn = 110 / e.currentTarget.clientHeight,
              dx = e.clientX - d.x,
              dy = e.clientY - d.y,
              cam = view.current;
            cam.lon -= dx * turn;
            cam.lat = max(-60, min(60, cam.lat + dy * turn));
            cam.spin = max(-0.4, min(0.4, cam.spin * 0.6 - dx * turn * 0.025));
            drag.current = {
              x: e.clientX,
              y: e.clientY,
              moved: d.moved + abs(dx) + abs(dy),
            };
          }}
          onPointerUp={(e) => {
            const d = drag.current;
            drag.current = null;
            if (!d || d.moved > 6) return;
            // A tap, not a throw: pick the pin under it.
            const box = e.currentTarget.getBoundingClientRect(),
              x = e.clientX - box.left,
              y = e.clientY - box.top;
            const hit = pins.current.find((p) => Math.hypot(p.x - x, p.y - y) < 22);
            if (hit) go(hit.i);
          }}
          onPointerCancel={() => {
            drag.current = null;
          }}
        />
        <span ref={tag}>{city.label}</span>
      </div>
    </article>
  );
}
const geo = `
.gk-geo{overflow:hidden}
.gk-map{position:relative;height:clamp(270px,72cqw,400px);margin:6px 0 14px}
.gk-map canvas{width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab}
.gk-map canvas:active{cursor:grabbing}
.gk-map span{position:absolute;top:0;left:0;pointer-events:none;padding:4px 11px;border-radius:14px;background:var(--ink);color:var(--paper);font-size:12px;font-weight:600;white-space:nowrap;transition:opacity .25s}
.gk-choose{display:flex;gap:4px}
.gk-choose button,.gk-choose select{appearance:none;-webkit-appearance:none;border:0;height:36px;border-radius:18px;background:var(--soft);color:var(--ink);font:inherit;font-size:13px;cursor:pointer;transition:background .2s}
.gk-choose button{width:36px;display:grid;place-content:center;padding:0}
.gk-choose button:hover,.gk-choose select:hover{background:var(--line)}
.gk-choose svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.gk-choose select{width:104px;padding:0 10px;text-align:center;text-align-last:center;text-overflow:ellipsis}
.gk-choose option{background:var(--paper);color:var(--ink)}
`;

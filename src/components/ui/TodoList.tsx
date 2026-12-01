"use client";

import React, { useLayoutEffect, useRef, useState } from "react";

/* ------------------------------------------------------------------ */
/*  TodoList                                                           */
/*  Pill to-do rows. Checking one pops an orange check, draws a        */
/*  strikethrough, then the row sinks beneath the others and settles   */
/*  at the bottom (FLIP animation). Unchecking floats it back up.      */
/*  Zero dependencies besides React.                                   */
/* ------------------------------------------------------------------ */

export type Todo = { id: string; label: string; done?: boolean };

type TodoListProps = {
  items?: Todo[];
  /** check colour (default #f2581b) */
  accent?: string;
  /** ms to wait after the strike before the row moves (default 650) */
  settleDelay?: number;
  onChange?: (items: Todo[]) => void;
  className?: string;
};

const DEFAULT_ITEMS: Todo[] = [
  { id: "1", label: "Organize a user testing session" },
  { id: "2", label: "Prepare designs for client review" },
  { id: "3", label: "15-minute meditation" },
];

type Row = Todo & { done: boolean; rank: number; doneAt: number };

const sortRows = (rows: Row[]) =>
  [...rows].sort((a, b) =>
    a.done !== b.done ? (a.done ? 1 : -1) : a.done ? a.doneAt - b.doneAt : a.rank - b.rank,
  );

export default function TodoList({
  items = DEFAULT_ITEMS,
  accent = "#f2581b",
  settleDelay = 650,
  onChange,
  className = "",
}: TodoListProps) {
  const [rows, setRows] = useState<Row[]>(() =>
    sortRows(items.map((t, i) => ({ ...t, done: !!t.done, rank: i, doneAt: t.done ? i : 0 }))),
  );
  // the visual order lags the data a little so the strike can play first
  const [order, setOrder] = useState<string[]>(() => rows.map((r) => r.id));
  const [sinking, setSinking] = useState<string | null>(null);

  const nodes = useRef(new Map<string, HTMLLIElement>());
  const lastRects = useRef(new Map<string, DOMRect>());
  const timer = useRef<number | undefined>(undefined);

  const toggle = (id: string) => {
    const next = rows.map((r) => (r.id === id ? { ...r, done: !r.done, doneAt: performance.now() } : r));
    setRows(next);
    onChange?.(next.map(({ id, label, done }) => ({ id, label, done })));

    const target = next.find((r) => r.id === id)!;
    window.clearTimeout(timer.current);
    // capture positions right before the reorder (FLIP "first")
    timer.current = window.setTimeout(
      () => {
        nodes.current.forEach((el, key) => lastRects.current.set(key, el.getBoundingClientRect()));
        setSinking(target.done ? id : null);
        setOrder(sortRows(next).map((r) => r.id));
      },
      target.done ? settleDelay : 120,
    );
  };

  useLayoutEffect(() => () => window.clearTimeout(timer.current), []);

  // FLIP "last / invert / play"
  useLayoutEffect(() => {
    const prev = lastRects.current;
    if (!prev.size) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    nodes.current.forEach((el, id) => {
      const before = prev.get(id);
      if (!before) return;
      const after = el.getBoundingClientRect();
      const dy = before.top - after.top;
      if (!dy || reduce) return;

      const isSinker = id === sinking;
      el.animate(
        isSinker
          ? [
              { transform: `translateY(${dy}px) scale(.97)`, offset: 0 },
              { transform: `translateY(${dy + 6}px) scale(.94)`, offset: 0.18 }, // dips "under"
              { transform: `translateY(${dy * 0.15}px) scale(.95)`, offset: 0.8 },
              { transform: "translateY(0) scale(.97)", offset: 1 },
            ]
          : [
              { transform: `translateY(${dy}px)` },
              { transform: "translateY(-2px)", offset: 0.8 },
              { transform: "translateY(0)" },
            ],
        {
          duration: isSinker ? 620 : 520,
          easing: "cubic-bezier(.32,.72,.24,1)",
          delay: isSinker ? 0 : 40,
        },
      );
    });
    prev.clear();
  }, [order, sinking]);

  const byId = new Map(rows.map((r) => [r.id, r]));

  return (
    <ul className={`td-list ${className}`} style={{ ["--td-accent" as string]: accent }}>
      <style>{CSS}</style>
      {order.map((id) => {
        const r = byId.get(id);
        if (!r) return null;
        return (
          <li
            key={id}
            ref={(el) => {
              if (el) nodes.current.set(id, el);
              else nodes.current.delete(id);
            }}
            className={`td-row ${r.done ? "is-done" : ""} ${sinking === id ? "is-sinking" : ""}`}
          >
            <button
              type="button"
              role="checkbox"
              aria-checked={r.done}
              className="td-pill"
              onClick={() => toggle(id)}
            >
              <span className="td-box" aria-hidden>
                <span className="td-halo" />
                <svg viewBox="0 0 20 20" className="td-tick">
                  <path d="M6 10.4 8.7 13 14 7.4" />
                </svg>
              </span>
              <span className="td-text">
                {r.label}
                <span className="td-strike" aria-hidden />
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

const CSS = `
.td-list{
  --td-accent:#f2581b;
  list-style:none; margin:0; padding:0; display:flex; flex-direction:column; align-items:flex-start; gap:8px;
  font-family:"Inter",ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;
  -webkit-font-smoothing:antialiased;
}
.td-row{position:relative; z-index:2; transform-origin:left center; will-change:transform;
  transition:transform .35s cubic-bezier(.3,.7,.2,1)}
.td-row.is-done{transform:scale(.97)}
.td-row.is-sinking{z-index:1}

.td-pill{
  all:unset; box-sizing:border-box; cursor:pointer;
  display:inline-flex; align-items:center; gap:12px;
  height:44px; padding:0 18px 0 12px; border-radius:13px;
  background:#fff; color:#1c1c1c; font-size:15px; letter-spacing:-.01em;
  box-shadow:0 0 0 1px rgba(0,0,0,.035), 0 1px 2px rgba(0,0,0,.03), 0 4px 14px rgba(0,0,0,.035);
  transition:box-shadow .2s ease, transform .15s ease;
}
.td-pill:hover{box-shadow:0 0 0 1px rgba(0,0,0,.05), 0 2px 4px rgba(0,0,0,.04), 0 8px 20px rgba(0,0,0,.05)}
.td-pill:active{transform:scale(.985)}
.td-pill:focus-visible{outline:2px solid var(--td-accent); outline-offset:2px}

/* checkbox */
.td-box{position:relative; width:22px; height:22px; flex:none; border-radius:50%;
  box-shadow:0 0 0 1.5px #e6e6e6 inset; display:grid; place-items:center;
  transition:box-shadow .2s ease}
.td-pill:hover .td-box{box-shadow:0 0 0 1.5px #d2d2d2 inset}
.td-box::before{content:""; position:absolute; inset:0; border-radius:50%; background:var(--td-accent);
  transform:scale(0); transition:transform .32s cubic-bezier(.3,1.6,.5,1)}
.is-done .td-box::before{transform:scale(1)}
.td-halo{position:absolute; inset:-7px; border-radius:50%;
  background:radial-gradient(circle, color-mix(in srgb, var(--td-accent) 30%, transparent) 0%, transparent 70%);
  opacity:0; transform:scale(.4); pointer-events:none}
.td-pill:active .td-halo{opacity:1; transform:scale(1); transition:all .2s ease}
.is-done .td-halo{animation:td-halo .55s ease-out}
.td-tick{position:relative; width:20px; height:20px}
.td-tick path{fill:none; stroke:#fff; stroke-width:2; stroke-linecap:round; stroke-linejoin:round;
  stroke-dasharray:14; stroke-dashoffset:14; transition:stroke-dashoffset .22s ease}
.is-done .td-tick path{stroke-dashoffset:0; transition-delay:.12s}

/* label + strikethrough */
.td-text{position:relative; white-space:nowrap; transition:color .45s ease .1s}
.is-done .td-text{color:#a3a3a3}
.td-strike{position:absolute; left:0; right:0; top:52%; height:1.5px; border-radius:2px; background:#a3a3a3;
  transform:scaleX(0); transform-origin:left center;
  transition:transform .45s cubic-bezier(.5,0,.2,1)}
.is-done .td-strike{transform:scaleX(1); transition-delay:.12s}
/* un-checking wipes the line back out to the right */
.td-row:not(.is-done) .td-strike{transform-origin:right center; transition-duration:.3s}

@keyframes td-halo{0%{opacity:1; transform:scale(.5)}100%{opacity:0; transform:scale(1.35)}}

@media (prefers-reduced-motion: reduce){
  .td-list *{transition-duration:0s !important; animation:none !important}
}
`;

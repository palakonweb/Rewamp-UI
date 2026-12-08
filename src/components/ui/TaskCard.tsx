"use client";

import React, { useMemo, useState } from "react";

/* ------------------------------------------------------------------ */
/*  TaskCard                                                           */
/*  Collapsed task header that expands on hover into a checklist.      */
/*  - segmented progress ring with done count                          */
/*  - click status pill -> inline status picker                        */
/*  - hover a row -> assignee avatar + "Assigned to / Done by" footer  */
/*  - hover an avatar -> spotlight that person's tasks                 */
/*  - light + dark themes. Zero dependencies besides React.            */
/* ------------------------------------------------------------------ */

export type Status = "todo" | "progress" | "review" | "done";

export type Person = { id: string; name: string; initial?: string; tone: "green" | "violet" | "indigo" | "amber" | "pink" };

export type Task = { id: string; label: string; done: boolean; assignee: string };

type TaskCardProps = {
  title?: string;
  due?: string;
  status?: Status;
  people?: Person[];
  tasks?: Task[];
  theme?: "light" | "dark";
  /** keep the checklist open instead of expanding on hover */
  defaultOpen?: boolean;
  onOpen?: () => void;
  onChange?: (tasks: Task[], status: Status) => void;
  className?: string;
};

const DEFAULT_PEOPLE: Person[] = [
  { id: "mara", name: "Mara", tone: "green" },
  { id: "jonas", name: "Jonas", tone: "violet" },
  { id: "priya", name: "Priya", tone: "indigo" },
];

const DEFAULT_TASKS: Task[] = [
  { id: "t1", label: "Welcome screen", done: true, assignee: "mara" },
  { id: "t2", label: "Workspace setup", done: true, assignee: "jonas" },
  { id: "t3", label: "Invite teammates", done: false, assignee: "mara" },
  { id: "t4", label: "First-run checklist", done: false, assignee: "priya" },
  { id: "t5", label: "Lifecycle emails", done: false, assignee: "jonas" },
];

const STATUS: Record<Status, { label: string; cls: string; Icon: () => React.ReactElement }> = {
  todo: { label: "To do", cls: "tc-s-todo", Icon: IconTodo },
  progress: { label: "In progress", cls: "tc-s-progress", Icon: IconProgress },
  review: { label: "In review", cls: "tc-s-review", Icon: IconReview },
  done: { label: "Done", cls: "tc-s-done", Icon: IconDone },
};
const STATUS_ORDER: Status[] = ["todo", "progress", "review", "done"];

/* ---------- icons ---------- */

function IconTodo() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
      <circle cx="6" cy="6" r="4.6" stroke="currentColor" strokeWidth="1.4" strokeDasharray="2.2 1.6" />
    </svg>
  );
}
function IconProgress() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
      <circle cx="6" cy="6" r="4.6" stroke="currentColor" strokeWidth="1.4" />
      <path d="M6 3.6V6.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="6" cy="8.1" r=".75" fill="currentColor" />
    </svg>
  );
}
function IconReview() {
  return (
    <svg width="13" height="12" viewBox="0 0 13 12" fill="none" aria-hidden>
      <path d="M1.2 6S3.3 2.4 6.5 2.4 11.8 6 11.8 6 9.7 9.6 6.5 9.6 1.2 6 1.2 6Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
      <circle cx="6.5" cy="6" r="1.5" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}
function IconDone() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
      <circle cx="6" cy="6" r="4.6" stroke="currentColor" strokeWidth="1.4" />
      <path d="M4 6.1 5.4 7.4 8 4.7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
const Arrow = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
    <path d="M2.5 6h7M6.5 3l3 3-3 3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ---------- pieces ---------- */

function Ring({ done, total }: { done: number; total: number }) {
  const r = 12;
  const c = 2 * Math.PI * r;
  const gap = 3.2;
  const seg = c / total - gap;
  return (
    <div className="tc-ring" aria-label={`${done} of ${total} done`}>
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden>
        {Array.from({ length: total }).map((_, i) => (
          <circle
            key={i}
            cx="16"
            cy="16"
            r={r}
            fill="none"
            strokeWidth="2.6"
            strokeLinecap="round"
            className={i < done ? "on" : ""}
            strokeDasharray={`${seg} ${c - seg}`}
            // start at 12 o'clock, each segment rotated into place
            transform={`rotate(${-90 + (i * 360) / total + (gap / c) * 180} 16 16)`}
            style={{ transitionDelay: `${i * 40}ms` }}
          />
        ))}
      </svg>
      <span key={done} className="tc-ring-n">
        {done}
      </span>
    </div>
  );
}

function Avatar({ p, size = 22, className = "" }: { p: Person; size?: number; className?: string }) {
  return (
    <span className={`tc-av tc-tone-${p.tone} ${className}`} style={{ width: size, height: size }} title={p.name}>
      {p.initial ?? p.name[0]}
    </span>
  );
}

function Check({ on }: { on: boolean }) {
  return (
    <span className={`tc-check ${on ? "is-on" : ""}`} aria-hidden>
      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
        <path d="M2.4 5.2 4.2 6.9 7.6 3.3" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

/* ---------- card ---------- */

export default function TaskCard({
  title = "Onboarding flow",
  due = "Due Oct 24",
  status: initialStatus = "progress",
  people = DEFAULT_PEOPLE,
  tasks: initialTasks = DEFAULT_TASKS,
  theme = "light",
  defaultOpen = false,
  onOpen,
  onChange,
  className = "",
}: TaskCardProps) {
  const [tasks, setTasks] = useState(initialTasks);
  const [status, setStatus] = useState<Status>(initialStatus);
  const [hovered, setHovered] = useState(false);
  const [picker, setPicker] = useState(false);
  const [rowHover, setRowHover] = useState<string | null>(null);
  const [personHover, setPersonHover] = useState<string | null>(null);

  const open = defaultOpen || hovered || picker;
  const byId = useMemo(() => Object.fromEntries(people.map((p) => [p.id, p])), [people]);
  const doneCount = tasks.filter((t) => t.done).length;

  const toggle = (id: string) => {
    const next = tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
    setTasks(next);
    onChange?.(next, status);
  };
  const pick = (s: Status) => {
    setStatus(s);
    setPicker(false);
    onChange?.(tasks, s);
  };

  // footer text, by priority: hovered person > hovered row > summary
  let footer: React.ReactNode;
  if (personHover && byId[personHover]) {
    const mine = tasks.filter((t) => t.assignee === personHover);
    footer = (
      <>
        <b>{byId[personHover].name}</b>
        <span className="tc-dim"> · {mine.filter((t) => t.done).length} of {mine.length} done</span>
      </>
    );
  } else if (rowHover) {
    const t = tasks.find((x) => x.id === rowHover)!;
    const p = byId[t.assignee];
    footer = (
      <>
        <span className="tc-dim">{t.done ? "Done by " : "Assigned to "}</span>
        <b>{p?.name ?? "Nobody"}</b>
      </>
    );
  } else {
    const left = tasks.length - doneCount;
    footer = <span className="tc-dim">{left === 0 ? "All done" : `${left} left`}</span>;
  }

  const S = STATUS[status];

  return (
    <div
      className={`tc-root tc-${theme} ${open ? "is-open" : ""} ${className}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setPicker(false);
        setRowHover(null);
        setPersonHover(null);
      }}
      onFocus={() => setHovered(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setHovered(false);
          setPicker(false);
        }
      }}
    >
      <style>{CSS}</style>

      <div className="tc-card">
        {/* header */}
        <div className="tc-head">
          <Ring done={doneCount} total={tasks.length} />
          <div className="tc-meta">
            <div className="tc-title">{title}</div>
            <div className="tc-line">
              <button
                type="button"
                className={`tc-pill ${S.cls}`}
                aria-expanded={picker}
                onClick={() => setPicker((v) => !v)}
              >
                <S.Icon />
                <span key={status} className="tc-pill-label">
                  {S.label}
                </span>
              </button>
              <span className="tc-due">{due}</span>
            </div>
          </div>
          <div className={`tc-stack ${personHover ? "has-focus" : ""}`} onMouseLeave={() => setPersonHover(null)}>
            {people.map((p, i) => (
              <span
                key={p.id}
                className={`tc-stack-item ${personHover === p.id ? "is-focus" : ""}`}
                style={{ zIndex: personHover === p.id ? 10 : i + 1 }}
                onMouseEnter={() => setPersonHover(p.id)}
              >
                <Avatar p={p} />
              </span>
            ))}
          </div>
        </div>

        {/* status picker */}
        <div className={`tc-collapse ${picker ? "is-open" : ""}`}>
          <div>
            <div className="tc-picker" role="listbox" aria-label="Status">
              {STATUS_ORDER.map((s, i) => {
                const X = STATUS[s];
                return (
                  <button
                    key={s}
                    type="button"
                    role="option"
                    aria-selected={s === status}
                    className={`tc-pill ${X.cls} ${s === status ? "is-current" : ""}`}
                    style={{ transitionDelay: picker ? `${i * 35}ms` : "0ms" }}
                    onClick={() => pick(s)}
                  >
                    <X.Icon />
                    {X.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* checklist */}
        <div className={`tc-collapse ${open ? "is-open" : ""}`}>
          <div>
            <div className="tc-divider" />
            <ul className="tc-list">
              {tasks
                .filter((t) => !t.done)
                .map((t, i) => {
                  const p = byId[t.assignee];
                  const faded = personHover && t.assignee !== personHover;
                  return (
                    <li
                      key={t.id}
                      className={`tc-row ${faded ? "is-faded" : ""}`}
                      style={{ transitionDelay: open ? `${60 + i * 30}ms` : "0ms" }}
                      onMouseEnter={() => setRowHover(t.id)}
                      onMouseLeave={() => setRowHover(null)}
                    >
                      <button type="button" role="checkbox" aria-checked={t.done} onClick={() => toggle(t.id)}>
                        <Check on={t.done} />
                        <span className="tc-label">{t.label}</span>
                        {p && <Avatar p={p} size={18} className={`tc-row-av ${rowHover === t.id ? "is-shown" : ""}`} />}
                      </button>
                    </li>
                  );
                })}
            </ul>
          </div>
        </div>
      </div>

      {/* tray footer */}
      <div className={`tc-collapse ${open ? "is-open" : ""}`}>
        <div>
          <div className="tc-foot">
            <span key={String(personHover ?? rowHover ?? "sum")} className="tc-foot-text">
              {footer}
            </span>
            <button type="button" className="tc-open" onClick={onOpen}>
              Open <Arrow />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- styles ---------- */

const CSS = `
.tc-root{
  --tray:#f1f1f1; --card:#fff; --line:#ececec; --text:#141414; --muted:#8b8b8b; --faint:#bdbdbd;
  --row-hover:#f4f4f4; --check:#141414; --check-ink:#fff; --ring-off:#dcdcdc; --ring-on:#141414;
  --shadow:0 1px 2px rgba(0,0,0,.04),0 4px 14px rgba(0,0,0,.05);
  font-family:"Inter",ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;
  -webkit-font-smoothing:antialiased;
  width:340px; padding:4px; border-radius:20px; background:var(--tray); color:var(--text);
  box-sizing:border-box;
  transition:box-shadow .3s ease, background .3s ease;
}
.tc-root *{box-sizing:border-box}
:where(.tc-root) :where(button){font:inherit; color:inherit; background:none; border:0; padding:0; margin:0; cursor:pointer}
.tc-root button:focus-visible{outline:2px solid #7aa7ff; outline-offset:2px; border-radius:8px}

.tc-dark{
  --tray:#1a1a1a; --card:#1f1f1f; --line:#2c2c2c; --text:#f2f2f2; --muted:#8d8d8d; --faint:#575757;
  --row-hover:#272727; --check:#f2f2f2; --check-ink:#1a1a1a; --ring-off:#3a3a3a; --ring-on:#f2f2f2;
  --shadow:0 0 0 1px #2b2b2b inset, 0 6px 20px rgba(0,0,0,.35);
}

.tc-card{background:var(--card); border-radius:16px; box-shadow:var(--shadow); padding:12px 14px; position:relative; z-index:1}

/* expand/collapse with the grid 0fr -> 1fr trick */
.tc-collapse{display:grid; grid-template-rows:0fr; transition:grid-template-rows .38s cubic-bezier(.3,.7,.2,1)}
.tc-collapse.is-open{grid-template-rows:1fr}
.tc-collapse>div{overflow:hidden; min-height:0}

/* header */
.tc-head{display:flex; align-items:center; gap:10px}
.tc-meta{flex:1; min-width:0}
.tc-title{font-size:14px; font-weight:600; letter-spacing:-.01em; line-height:1.25}
.tc-line{display:flex; align-items:center; gap:7px; margin-top:4px}
.tc-due{font-size:12.5px; color:var(--muted)}

.tc-ring{position:relative; width:32px; height:32px; flex:none}
.tc-ring circle{stroke:var(--ring-off); transition:stroke .35s ease}
.tc-ring circle.on{stroke:var(--ring-on)}
.tc-ring-n{position:absolute; inset:0; display:grid; place-items:center; font-size:12px; font-weight:600;
  animation:tc-pop .35s cubic-bezier(.3,1.5,.5,1)}

/* status pills */
.tc-pill{display:inline-flex; align-items:center; gap:5px; height:22px; padding:0 7px; border-radius:6px;
  font-size:12.5px; font-weight:500; white-space:nowrap; transition:transform .15s ease, filter .15s ease, background .25s, color .25s}
.tc-pill:hover{filter:brightness(.97)}
.tc-pill:active{transform:scale(.96)}
.tc-pill-label{display:inline-block; animation:tc-fade-up .25s ease}
.tc-s-todo{background:#EEEEEE; color:#5d55d8}
.tc-s-progress{background:#EEEEEE; color:#b0560a}
.tc-s-review{background:#EDEDED; color:#2e66d6}
.tc-s-done{background:#F0F0F0; color:#1e8a3b}
.tc-dark .tc-s-todo{background:#252525; color:#a49dff}
.tc-dark .tc-s-progress{background:#2C2C2C; color:#f0a95a}
.tc-dark .tc-s-review{background:#292929; color:#7fa8ff}
.tc-dark .tc-s-done{background:#2C2C2C; color:#5fd17f}

.tc-picker{display:flex; flex-wrap:wrap; gap:6px; padding-top:10px}
.tc-picker .tc-pill{height:26px; padding:0 9px; opacity:0; transform:translateY(-4px)}
.tc-collapse.is-open .tc-picker .tc-pill{opacity:1; transform:none; transition:opacity .25s ease, transform .25s ease, filter .15s}
.tc-picker .tc-pill.is-current{box-shadow:0 0 0 1px currentColor inset}

/* avatars */
.tc-av{display:inline-grid; place-items:center; border-radius:50%; font-size:10.5px; font-weight:600; flex:none;
  box-shadow:0 0 0 2px var(--card)}
.tc-tone-green{background:#EAEAEA; color:#2c7a3c}
.tc-tone-violet{background:#E0E0E0; color:#5a3db3}
.tc-tone-indigo{background:#E0E0E0; color:#3a49b2}
.tc-tone-amber{background:#fbe8c8; color:#9a5b05}
.tc-tone-pink{background:#E3E3E3; color:#ad2f6c}
.tc-dark .tc-tone-green{background:#404040; color:#9be0a8}
.tc-dark .tc-tone-violet{background:#352c55; color:#c4b4ff}
.tc-dark .tc-tone-indigo{background:#2a3157; color:#aeb9ff}
.tc-dark .tc-tone-amber{background:#4a3612; color:#f5c777}
.tc-dark .tc-tone-pink{background:#4d2338; color:#ffaed3}

.tc-stack{display:flex; align-self:flex-start; margin-top:4px; padding-left:6px}
.tc-stack-item{margin-left:-6px; position:relative; transition:transform .2s cubic-bezier(.3,1.4,.5,1), opacity .2s, margin .2s}
.tc-stack-item .tc-av{cursor:default}
.tc-stack.has-focus .tc-stack-item{opacity:.45}
.tc-stack.has-focus .tc-stack-item.is-focus{opacity:1; transform:scale(1.14)}

/* list */
.tc-divider{height:1px; background:var(--line); margin:12px 0 6px}
.tc-list{list-style:none; margin:0 -6px; padding:0}
.tc-row{opacity:0; transform:translateY(-3px); transition:opacity .25s ease, transform .25s ease}
.is-open .tc-row{opacity:1; transform:none}
.tc-row.is-faded{opacity:.35 !important}
.tc-row button{width:100%; display:flex; align-items:center; gap:10px; height:30px; padding:0 6px; border-radius:8px;
  text-align:left; transition:background .15s ease}
.tc-row button:hover{background:var(--row-hover)}
.tc-label{flex:1; font-size:13.5px; transition:color .25s ease}
.tc-row.is-done .tc-label{color:var(--muted)}

.tc-check{width:16px; height:16px; border-radius:50%; flex:none; display:grid; place-items:center;
  box-shadow:0 0 0 1.4px var(--faint) inset; transition:background .2s ease, box-shadow .2s ease, transform .2s}
.tc-check svg path{stroke:var(--check-ink); stroke-dasharray:9; stroke-dashoffset:9; transition:stroke-dashoffset .25s ease .05s}
.tc-check.is-on{background:var(--check); box-shadow:0 0 0 1.4px var(--check) inset; animation:tc-pop .3s cubic-bezier(.3,1.6,.5,1)}
.tc-check.is-on svg path{stroke-dashoffset:0}
.tc-row button:hover .tc-check:not(.is-on){box-shadow:0 0 0 1.4px var(--muted) inset}

.tc-row-av{opacity:0; transform:scale(.6); transition:opacity .18s ease, transform .22s cubic-bezier(.3,1.5,.5,1); box-shadow:none}
.tc-row-av.is-shown{opacity:1; transform:none}

/* footer (sits in the tray, under the card) */
.tc-foot{display:flex; align-items:center; justify-content:space-between; padding:10px 12px 7px; font-size:12.5px}
.tc-foot b{font-weight:600}
.tc-dim{color:var(--muted)}
.tc-foot-text{animation:tc-fade-up .22s ease}
.tc-open{display:inline-flex; align-items:center; gap:5px; font-weight:500; font-size:12.5px; transition:gap .2s ease}
.tc-open:hover{gap:8px}

@keyframes tc-pop{0%{transform:scale(.7)}100%{transform:scale(1)}}
@keyframes tc-fade-up{from{opacity:0; transform:translateY(3px)}to{opacity:1; transform:none}}

@media (prefers-reduced-motion: reduce){
  .tc-root *{transition-duration:0s !important; animation:none !important}
}
`;

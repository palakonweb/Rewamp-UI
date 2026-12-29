"use client";
import * as React from "react";

export type DurationBookCallProps = {
  /** Omit for the interactive demo. Resolve on success, reject or return false on failure. */
  onBook?: (minutes: number) => void | boolean | Promise<void | boolean>;
  initialDuration?: number;
  theme?: "light" | "dark" | "auto";
  /** Milliseconds until reset. Defaults to 2400 for the demo and 0 for live bookings. */
  resetAfter?: number;
};
const limit = (value: number) =>
  Math.max(15, Math.min(120, Math.round(value / 15) * 15));
export function DurationBookCallButton({
  initialDuration = 30,
  onBook,
  theme = "auto",
  resetAfter = onBook ? 0 : 2400,
}: DurationBookCallProps) {
  const [phase, set] = React.useState<"idle" | "picker" | "booked">("idle");
  const [duration, change] = React.useState(() => limit(initialDuration));
  const [busy, wait] = React.useState(false),
    [error, fail] = React.useState(false);
  const pending = React.useRef(false),
    alive = React.useRef(true);
  const main = React.useRef<HTMLButtonElement>(null),
    picker = React.useRef<HTMLDivElement>(null),
    shell = React.useRef<HTMLDivElement>(null);
  const initial = React.useRef(false);
  const open = phase === "picker";
  React.useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  React.useEffect(() => {
    if (!initial.current) return;
    if (
      !shell.current?.contains(document.activeElement) &&
      document.activeElement !== document.body
    )
      return;
    if (open) picker.current?.focus({ preventScroll: true });
    else if (phase === "booked") shell.current?.focus({ preventScroll: true });
    else main.current?.focus({ preventScroll: true });
  }, [phase, open]);
  React.useEffect(() => {
    if (phase !== "booked" || resetAfter <= 0) return;
    const id = setTimeout(() => set("idle"), resetAfter);
    return () => clearTimeout(id);
  }, [phase, resetAfter]);
  function adjust(next: number) {
    if (pending.current) return;
    const value = limit(next);
    if (value === duration) return;
    change(value);
    fail(false);
  }
  function cancel() {
    if (!pending.current) {
      fail(false);
      set("idle");
    }
  }
  async function confirm() {
    if (!open || pending.current) return;
    pending.current = true;
    wait(true);
    fail(false);
    try {
      const ok = await onBook?.(duration);
      if (!alive.current) return;
      if (ok === false) fail(true);
      else set("booked");
    } catch {
      if (alive.current) fail(true);
    } finally {
      pending.current = false;
      if (alive.current) wait(false);
    }
  }
  const key = (e: React.KeyboardEvent) => {
    if (!open) return;
    if (e.key === "Escape") {
      e.preventDefault();
      cancel();
    }
    if (e.target !== picker.current) return;
    const choices: Record<string, number> = {
      ArrowUp: duration + 15,
      ArrowDown: duration - 15,
      Home: 15,
      End: 120,
    };
    if (e.key in choices) {
      e.preventDefault();
      adjust(choices[e.key]);
    }
    if (e.key === "Enter" && !e.repeat) {
      e.preventDefault();
      void confirm();
    }
  };
  return (
    <div
      ref={shell}
      tabIndex={-1}
      className="dbcall"
      data-theme={theme}
      data-phase={phase}
      onKeyDown={key}
    >
      <style>{css}</style>
      <div className="db-body">
        <button
          ref={main}
          type="button"
          className="db-start"
          disabled={phase !== "idle"}
          aria-hidden={phase !== "idle"}
          onClick={() => {
            initial.current = true;
            set("picker");
          }}
        >
          Book a call
        </button>
        <div className="db-picker" aria-hidden={!open}>
          <button
            type="button"
            className="db-close"
            aria-label="Cancel"
            onClick={cancel}
            disabled={!open || busy}
          >
            <svg viewBox="0 0 16 16">
              <path d="m4 4 8 8m0-8-8 8" />
            </svg>
          </button>
          <div
            ref={picker}
            className="db-read"
            tabIndex={open && !busy ? 0 : -1}
            role="spinbutton"
            aria-label="Call duration"
            aria-valuemin={15}
            aria-valuemax={120}
            aria-valuenow={duration}
            aria-valuetext={duration + " minutes"}
            aria-disabled={busy}
          >
            <span className="db-wheel">
              {[15, 30, 45, 60, 75, 90, 105, 120].map((v) => (
                <span
                  key={v}
                  aria-hidden
                  style={{
                    transform:
                      "translateY(" + ((v - duration) / 15) * 105 + "%)",
                    opacity: v === duration ? 1 : 0,
                  }}
                >
                  {v}
                </span>
              ))}
            </span>
            <span>min</span>
          </div>
          <div className="db-steps">
            {[1, -1].map((d) => (
              <button
                type="button"
                key={d}
                disabled={
                  !open ||
                  busy ||
                  (d === 1 ? duration === 120 : duration === 15)
                }
                aria-label={d === 1 ? "Increase duration" : "Decrease duration"}
                onClick={() => adjust(duration + d * 15)}
              >
                <svg viewBox="0 0 16 16">
                  <path d={d === 1 ? "m4 10 4-4 4 4" : "m4 6 4 4 4-4"} />
                </svg>
              </button>
            ))}
          </div>
          <button
            type="button"
            className="db-confirm"
            disabled={!open || busy}
            aria-busy={busy}
            onClick={confirm}
          >
            {busy ? "Booking…" : "Confirm"}
          </button>
        </div>
        <div className="db-done" role="status" aria-live="polite">
          {phase === "booked" && (
            <>
              <span className="db-check">
                <svg viewBox="0 0 16 16">
                  <path pathLength="1" d="m3 8 3 3 7-7" />
                </svg>
              </span>
              Booked
            </>
          )}
        </div>
      </div>
      {error && (
        <span className="db-error" role="alert">
          Couldn’t book the call. Try again.
        </span>
      )}
    </div>
  );
}
export default function DurationBookCallButtonShowcase(
  props: DurationBookCallProps,
) {
  return (
    <div
      style={{
        display: "grid",
        width: "100%",
        height: "100%",
        placeItems: "center",
        gridTemplateColumns: "100%",
        padding: "24px 10px",
        boxSizing: "border-box",
        background: "var(--bg,transparent)",
      }}
    >
      <DurationBookCallButton {...props} />
    </div>
  );
}
const dark =
  "--db-bg:#222225;--db-face:#39393d;--db-ink:#fafafa;--db-muted:#b6b6bc;--db-edge:#ffffff24;--db-shade:#0007";
const css = `
.dbcall{--db-bg:#eeeef1;--db-face:#fff;--db-ink:#19191d;--db-muted:#737379;--db-edge:#fff;--db-shade:#1a1a1a21;--db-ease:cubic-bezier(.22,.86,.23,1);position:relative;width:min(188px,100%);margin-inline:auto;outline:none;font:500 16px/1 -apple-system,BlinkMacSystemFont,"SF Pro Display","Segoe UI",sans-serif;color:var(--db-ink);letter-spacing:-.025em;transition:width .51s var(--db-ease)}
@media(prefers-color-scheme:dark){.dbcall[data-theme=auto]{${dark}}}
:is(.dark,[data-theme=dark]) .dbcall[data-theme=auto],.dbcall[data-theme=dark]{${dark}}
:is(.light,[data-theme=light]) .dbcall[data-theme=auto]{--db-bg:#eeeef1;--db-face:white;--db-ink:#19191d;--db-muted:#737379;--db-edge:white;--db-shade:#1a1a1a21}
.dbcall[data-phase=picker]{width:min(332px,100%)}
.dbcall[data-phase=booked]{width:min(170px,100%)}
.dbcall *{box-sizing:border-box}
.db-body{border-radius:100px;position:relative;height:62px;overflow:hidden;background:linear-gradient(#fff1,transparent),var(--db-face);box-shadow:inset 0 1px 1px var(--db-edge),inset 0 -2px 5px #16161608,0 0 0 1px #8989891a,0 2px 4px #12121208,0 9px 24px -9px var(--db-shade);transition:background-color .36s,box-shadow .32s,transform .28s var(--db-ease)}
.dbcall[data-phase=picker] .db-body{background-color:var(--db-bg)}
.dbcall button{position:relative;display:grid;place-items:center;cursor:pointer;appearance:none;touch-action:manipulation;border:0;margin:0;padding:0;color:inherit;font:inherit;letter-spacing:inherit;border-radius:99px;background:none;transition:transform .25s var(--db-ease),opacity .18s,background-color .24s;white-space:nowrap}
.dbcall button:disabled{cursor:default}
.dbcall button:focus-visible,.db-read:focus-visible{outline:2px solid var(--component-accent,#007aff);outline-offset:-3px}
.dbcall .db-start,.db-picker,.db-done{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;white-space:nowrap;font-weight:600;opacity:0;pointer-events:none;transform:translateY(6px) scale(.95);filter:blur(4px);transition:opacity .16s,filter .24s,transform .39s var(--db-ease)}
.dbcall .db-start{font-size:17px}
.dbcall[data-phase=idle] .db-start,.dbcall[data-phase=picker] .db-picker,.dbcall[data-phase=booked] .db-done{opacity:1;pointer-events:auto;transform:none;filter:none;transition-delay:.12s}
.db-picker{padding:6px;gap:clamp(4px,1.8vw,10px);font-weight:500}
.dbcall svg{width:16px;height:16px;stroke:currentColor;stroke-width:1.9;fill:none;stroke-linecap:round;stroke-linejoin:round}
.dbcall .db-close{width:38px;height:42px;color:var(--db-muted)}
.db-read{display:flex;align-items:baseline;gap:5px;color:var(--db-muted);border-radius:12px;padding:3px 4px;outline:none;font-size:15px;user-select:none}
.db-wheel{display:inline-block;position:relative;vertical-align:bottom;font-weight:600;font-size:25px;letter-spacing:-.05em;font-variant-numeric:tabular-nums;color:var(--db-ink);width:1.73em;height:32px;overflow:hidden}
.db-wheel span{position:absolute;inset:0;text-align:right;line-height:32px;transition:transform .34s var(--db-ease),opacity .22s}
.db-read>span:last-child{align-self:center;padding-top:4px}
.db-steps{display:grid;width:36px;height:50px;margin-right:auto}
.db-steps button{height:25px;width:100%}
.db-steps button:disabled{opacity:.2}
.dbcall .db-confirm{height:50px;width:36%;flex-shrink:0;background:var(--db-face);font-size:15px;font-weight:600;box-shadow:inset 0 1px 1px var(--db-edge),0 1px 3px #2222,0 4px 11px -5px var(--db-shade)}
.db-done{gap:9px;font-size:17px}
.db-check{width:24px;height:24px;color:white;background:var(--component-accent-fill,#0071eb);border-radius:50%;display:grid;place-items:center;animation:db-pop .42s .11s both}
.db-check path{stroke-width:2.3;stroke-dasharray:1;animation:db-draw .29s .23s both}
.db-error{position:absolute;left:0;top:calc(100% + 12px);width:100%;text-align:center;font-size:13px;line-height:1.35}
@media(hover:hover){.dbcall[data-phase=idle] .db-body:hover,.db-confirm:hover{transform:translateY(-1px)}.db-steps button:enabled:hover,.db-close:hover{background:#8c8c8c1b}}
.dbcall[data-phase=idle] .db-body:active,.dbcall button:enabled:not(.db-start):active{transform:scale(.955);transition-duration:.1s}
@keyframes db-pop{from{transform:scale(.55)}65%{transform:scale(1.08)}to{transform:scale(1)}}
@keyframes db-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@media(prefers-reduced-motion:reduce){.dbcall,.dbcall *{animation:none!important;transition:none!important}}
`;

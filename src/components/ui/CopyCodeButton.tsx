"use client";
import * as React from "react";

export interface CopyCodeButtonProps {
  code?: string;
  theme?: "auto" | "light" | "dark";
  /** Delay between characters in milliseconds. */
  stagger?: number;
  resetAfter?: number;
  className?: string;
  style?: React.CSSProperties;
  onCopied?: (code: string) => void;
}

async function writeCode(code: string) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(code);
      return true;
    }
  } catch {
    /* Try the selection-based fallback in restricted previews. */
  }
  const previous = document.activeElement;
  const input = document.createElement("textarea");
  input.readOnly = true;
  input.value = code;
  input.style.cssText =
    "position:fixed;left:0;top:0;opacity:0;pointer-events:none;font-size:16px";
  document.body.appendChild(input);
  try {
    input.focus({ preventScroll: true });
    input.select();
    return document.execCommand("copy") === true;
  } catch {
    return false;
  } finally {
    input.remove();
    if (previous instanceof HTMLElement)
      previous.focus({ preventScroll: true });
  }
}

export function CopyCodeButton({
  code = "MEOW2026",
  ...props
}: CopyCodeButtonProps) {
  return <CodePill key={code} code={code} {...props} />;
}
export default CopyCodeButton;
export const CopyCodeButtonShowcase = CopyCodeButton;

function CodePill({
  code,
  theme = "auto",
  stagger = 72,
  resetAfter = 2000,
  className = "",
  style,
  onCopied,
}: CopyCodeButtonProps & { code: string }) {
  const [phase, setPhase] = React.useState<
    "ready" | "pending" | "copied" | "manual"
  >("ready");
  const [cycle, replay] = React.useState(0);
  const busy = React.useRef(false),
    alive = React.useRef(true);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const manual = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      clearTimeout(timer.current);
    };
  }, []);
  React.useEffect(() => {
    if (phase === "manual") {
      manual.current?.focus();
      manual.current?.select();
    }
  }, [phase]);
  async function copy() {
    if (!code || busy.current) return;
    busy.current = true;
    setPhase("pending");
    const success = await writeCode(code);
    if (!alive.current) return;
    if (!success) {
      busy.current = false;
      setPhase("manual");
      return;
    }
    setPhase("copied");
    timer.current = setTimeout(
      () => {
        busy.current = false;
        replay((n) => n + 1);
        setPhase("ready");
      },
      Math.max(650, resetAfter),
    );
    onCopied?.(code);
  }
  const chars = Array.from(code);
  const delay = Math.max(
    0,
    Math.min(stagger, 1050 / Math.max(1, chars.length - 1)),
  );
  const copied = phase === "copied";
  return (
    <div
      className={"cc-pill " + className}
      data-theme={theme}
      data-state={phase}
      style={style}
    >
      <style>{css}</style>
      <div className="cc-row">
        {phase === "manual" ? (
          <input
            ref={manual}
            aria-label="Select and copy this code"
            readOnly
            value={code}
            onClick={(e) => e.currentTarget.select()}
          />
        ) : (
          <span
            className="cc-code"
            key={cycle}
            title={code}
            style={{
              fontSize:
                chars.length > 10
                  ? "clamp(13px," +
                    Math.max(3.6, 68 / chars.length) +
                    "cqw,20px)"
                  : undefined,
            }}
          >
            <span className="cc-sr">{code}</span>
            {chars.map((ch, i) => (
              <span
                aria-hidden="true"
                className="cc-letter"
                key={i}
                style={{
                  animationDelay: (cycle ? 60 : 115) + i * delay + "ms",
                }}
              >
                {ch}
              </span>
            ))}
          </span>
        )}
        <button
          type="button"
          className="cc-action"
          onClick={copy}
          disabled={!code}
          aria-label="Copy code"
          aria-disabled={copied || phase === "pending"}
          aria-busy={phase === "pending"}
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.55"
            aria-hidden="true"
          >
            <rect x="6.5" y="6.5" width="10.5" height="11" rx="2.6" />
            <path
              strokeLinecap="round"
              d="M3.7 13.2A2.5 2.5 0 0 1 2.5 11V5A2.5 2.5 0 0 1 5 2.5h5.7a2.5 2.5 0 0 1 2.4 1.7"
            />
          </svg>
          {phase === "manual" ? "Retry" : "Copy"}
        </button>
      </div>
      <span
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="cc-status"
      >
        {copied && (
          <>
            <span className="cc-tick">
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="m3 8 3.3 3.3L13 4.7"
                  pathLength="1"
                  stroke="white"
                  strokeWidth="2.15"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            Code copied
          </>
        )}
        {phase === "manual" && (
          <span className="cc-error">
            Clipboard unavailable. Copy the selected code manually.
          </span>
        )}
      </span>
    </div>
  );
}
const light =
  "--tray:#efeff2;--face:#fff;--ink:#202024;--edge:#fff;--border:#16161c0e;--shade:#1a1a1a1a;--glint:#ffffffa6;--done:var(--component-accent-fill,#0071eb)";
const dark =
  "--tray:#212124;--face:#39393d;--ink:#fafafa;--edge:#ffffff29;--border:#ffffff0e;--shade:#0005;--glint:#ffffff0b;--done:var(--component-accent-fill,#0071eb)";
const css = `
.cc-pill{${light};position:relative;container-type:inline-size;width:min(100%,356px);height:66px;border-radius:999px;background:linear-gradient(170deg,var(--glint),transparent 65%),var(--tray);box-shadow:inset 0 1px 1px var(--edge),0 0 0 1px var(--border),0 7px 22px -10px var(--shade);color:var(--ink);font:500 16px/1 -apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Arial,sans-serif;isolation:isolate;transition:background-color .3s,color .3s,box-shadow .3s}
@media(prefers-color-scheme:dark){.cc-pill[data-theme=auto]{${dark}}}
:is(.dark,[data-theme=dark]) .cc-pill[data-theme=auto],.cc-pill[data-theme=dark]{${dark}}
:is(.light,[data-theme=light]) .cc-pill[data-theme=auto],.cc-pill[data-theme=light]{${light}}
.cc-pill *{box-sizing:border-box}
.cc-row,.cc-status{position:absolute;inset:0;display:flex;align-items:center}
.cc-row{justify-content:space-between;gap:9px;padding:7px 7px 7px 7.6cqw;transition:opacity .22s,transform .36s cubic-bezier(.2,.8,.2,1),filter .23s}
.cc-code,.cc-pill input{display:block;min-width:0;white-space:pre;overflow-x:auto;scrollbar-width:none;font:600 clamp(16px,5.9cqw,21px)/1.55 ui-monospace,"SFMono-Regular",Menlo,monospace;letter-spacing:.095em;color:inherit;user-select:all}
.cc-pill input{width:100%;background:transparent;border:0;outline:none}
.cc-letter{display:inline-block;animation:cc-arrive .5s cubic-bezier(.18,.88,.25,1) backwards}
.cc-pill .cc-action{appearance:none;flex:none;display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:0 clamp(14px,6cqw,24px);height:52px;border:0;border-radius:99px;color:inherit;background:var(--face);letter-spacing:-.025em;font:600 15px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;box-shadow:inset 0 1px 1px var(--edge),0 1px 2px var(--border),0 4px 11px -3px var(--shade);cursor:pointer;touch-action:manipulation;transition:transform .28s cubic-bezier(.2,.8,.2,1),box-shadow .24s,background-color .3s}
.cc-action svg>*{transition:transform .3s cubic-bezier(.2,.85,.25,1)}
.cc-action:focus-visible{outline:2px solid var(--component-accent,#007aff);outline-offset:2px}
@media(hover:hover){
.cc-action:hover{transform:translateY(-1px);box-shadow:inset 0 1px 1px var(--edge),0 2px 4px var(--border),0 7px 16px -4px var(--shade)}
.cc-action:hover rect{transform:translate(1px,1px)}
.cc-action:hover path{transform:translate(-1px,-1px)}}
.cc-pill .cc-action:active{transform:scale(.955);transition-duration:.1s}
.cc-action:disabled{opacity:.45;cursor:default}
.cc-status{pointer-events:none;justify-content:center;gap:9px;letter-spacing:-.03em;font-weight:600}
.cc-pill[data-state=copied] .cc-row{opacity:0;transform:scale(.94);filter:blur(4px);pointer-events:none}
.cc-pill[data-state=copied] .cc-status{animation:cc-arrive .4s .1s both}
.cc-tick{width:24px;height:24px;border-radius:50%;background:var(--done);display:grid;place-items:center;animation:cc-pop .45s .12s both}
.cc-tick path{stroke-dasharray:1;animation:cc-check .28s .24s ease-out both}
.cc-error{position:absolute;top:calc(100% + 12px);font-size:12px;font-weight:500;line-height:1.45;letter-spacing:0;text-align:center}
.cc-sr{user-select:none;position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@container(max-width:265px){.cc-action svg{display:none}.cc-code{letter-spacing:.04em}.cc-row{padding-left:5cqw}}
@keyframes cc-arrive{from{opacity:0;transform:translateY(9px) scale(.9);filter:blur(5px)}to{opacity:1;transform:translateY(0) scale(1);filter:blur(0)}}
@keyframes cc-pop{0%{transform:scale(.55)}65%{transform:scale(1.08)}100%{transform:scale(1)}}
@keyframes cc-check{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@media(prefers-reduced-motion:reduce){.cc-pill,.cc-pill *{animation:none!important;transition:none!important}}
`;
